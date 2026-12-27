"""Run in the app container. Pure workflow checks and mocked provider responses."""

import unittest
from datetime import datetime
from unittest.mock import Mock, patch

from fastapi import HTTPException

from backend import assistant as ai
from backend.domain import (
    IST,
    Intake,
    clock,
    make,
    permitted,
    scoped,
    seed,
    staff_due,
    update,
)
from backend.report import summary


class Workflow(unittest.TestCase):
    def setUp(self):
        self.t = clock()
        self.data = {
            "origin": "celldna",
            "lang": "English",
            "name": "Demo Example",
            "kind": "Consultation",
            "country": "UAE",
            "city": "Dubai",
            "contact": "demo@example.org",
            "campaign": "test",
            "note": "Book a visit",
            "source": "Google Organic",
            "consent": True,
        }
        self.r = make(self.data, self.t)

    def op(self, op, value=None, role="admin"):
        update(self.r, op, value, role, self.t)

    def test_consent(self):
        with self.assertRaises(HTTPException):
            Intake(ticket="fictional-123", **{**self.data, "consent": False}).validate_fields()
        self.assertFalse(permitted(self.r, "dr-rao"))
        self.op("decline", "dr-rao")
        self.assertFalse(permitted(self.r, "dr-rao"))
        with self.assertRaises(HTTPException):
            self.op("accept", role="dr-rao")

    def test_handoff(self):
        self.op("grant", "dr-rao")
        self.assertEqual(scoped(self.r, "dr-rao")["note"], "")
        with self.assertRaises(HTTPException):
            self.op("accept", role="celldna")
        with self.assertRaises(HTTPException):
            self.op("contact", role="dr-rao")
        self.op("accept", role="dr-rao")
        self.assertEqual(self.r["origin"], "celldna")
        self.assertEqual(self.r["source"], "Google Organic")
        self.assertEqual(self.r["brand"], "dr-rao")
        self.op("withdraw", role="celldna")
        self.assertIsNone(self.r["due"])
        self.assertFalse(permitted(self.r, "dr-rao"))
        with self.assertRaises(HTTPException):
            self.op("schedule", self.t + 86400)

    def test_booking_and_reporting(self):
        self.op("grant", "dr-rao")
        self.op("accept")
        self.op("qualify")
        self.op("book", self.t + 3600)
        with self.assertRaises(HTTPException):
            self.op("pay", 5000)
        self.op("attend")
        self.op("pay", 5000)
        self.op("close", "Completed")
        self.assertIsNone(self.r["due"])
        parts = summary([self.r], 7)["parts"]
        self.assertEqual(parts["Outcomes"]["Unique enquiries"], 1)
        self.assertEqual(parts["Revenue by delivering brand (INR)"]["Dr Rao Medical Center"], 5000)
        self.assertEqual(parts["Origin"]["CellDNA India"], 1)

    def test_whatsapp(self):
        self.r = make({**self.data, "source": "WhatsApp"}, self.t)
        self.assertEqual(len(self.r["messages"]), 2)
        self.op("reply", "Thank you")
        self.op("withdraw")
        with self.assertRaises(HTTPException):
            self.op("reply", "Blocked")

    def test_permissions(self):
        for role in ["management", "marketing", "bscf", "dr-rao"]:
            with self.assertRaises(HTTPException):
                self.op("qualify", role=role)

    def test_weekend(self):
        def timestamp(d, h):
            return int(datetime(2026, 12, d, h, tzinfo=IST).timestamp())

        self.assertEqual(staff_due(timestamp(25, 17)), timestamp(28, 10))
        self.assertEqual(staff_due(timestamp(26, 9)), timestamp(28, 11))

    def test_seed(self):
        leads = list(seed(self.t))
        self.assertGreater(len(leads), 100)
        self.assertTrue(all(not r["due"] for r in leads if r["stage"] == "Closed"))
        self.assertEqual(len({r["country"] for r in leads}), 6)

    def test_assistant_boundaries(self):
        with patch.object(ai, "READY", True), patch.object(ai, "complete") as call:
            res = ai.assist("chat", "Suggest a treatment", "English", "dr-rao")
            self.assertIn("clinician", res["output"])
            call.assert_not_called()
            call.return_value = "an unapproved answer"
            self.assertIn(
                "coordinator", ai.assist("chat", "How to book?", "English", "dr-rao")["output"]
            )
        with patch.object(ai, "READY", False):
            self.assertEqual(
                ai.assist("classify", "طلب موعد", "Arabic", "dr-rao")["output"], "Consultation"
            )

    def test_providers(self):
        for provider in ("deepseek", "openai", "custom", "anthropic"):
            with (
                self.subTest(provider=provider),
                patch.multiple(
                    ai,
                    READY=True,
                    BASE="https://test.invalid",
                    PROVIDER=provider,
                    KEY="mock-secret",
                    MODEL="test",
                ),
                patch.object(ai.httpx, "post") as send,
            ):
                send.return_value = Mock()
                send.return_value.json.return_value = {
                    "content": [{"type": "text", "text": "OK"}],
                    "choices": [{"message": {"content": "OK"}}],
                }
                r = ai.assist("test", "", "English", "dr-rao")
                self.assertEqual(r["via"], provider)
                self.assertNotIn("mock-secret", str(ai.info()))
                self.assertTrue(
                    send.call_args.args[0].endswith(
                        "/messages" if provider == "anthropic" else "/chat/completions"
                    )
                )
                send.side_effect = ai.httpx.ConnectError("unreachable")
                self.assertEqual(ai.assist("test", "", "English", "dr-rao")["via"], "Local rules")
