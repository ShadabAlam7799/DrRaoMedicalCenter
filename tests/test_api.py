"""Integration checks in a disposable schema, isolated from the demo workspace."""

import os
import unittest
import uuid
from io import BytesIO
from unittest.mock import patch

import httpx
import psycopg
from openpyxl import load_workbook
from psycopg import sql

from backend import assistant, main


class API(unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls):
        cls.schema = "demo_test_" + uuid.uuid4().hex
        with psycopg.connect() as db:
            db.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(cls.schema)))
        cls.addClassCleanup(cls.drop_test_schema)
        p = patch.dict(os.environ, PGOPTIONS="-c search_path=" + cls.schema)
        p.start()
        cls.addClassCleanup(p.stop)
        main.setup()

    @classmethod
    def drop_test_schema(cls):
        with psycopg.connect() as db:
            db.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(cls.schema)))

    async def asyncSetUp(self):
        self.c = httpx.AsyncClient(
            transport=httpx.ASGITransport(app=main.app),
            base_url="http://test/api/",
            headers={"X-Demo-Role": "admin"},
        )
        self.addAsyncCleanup(self.c.aclose)
        self.form = {
            "ticket": uuid.uuid4().hex,
            "origin": "celldna",
            "lang": "English",
            "name": "Demo Example",
            "kind": "Consultation",
            "country": "UAE",
            "city": "Dubai",
            "contact": "synthetic@example.org",
            "campaign": "example",
            "note": "Book a visit",
            "source": "WhatsApp",
            "consent": True,
        }

    async def submit(self):
        response = await self.c.post("intake", json=self.form)
        self.assertEqual(response.status_code, 200)
        return "enquiries/" + str(response.json()["id"])

    async def test_retry_and_stale_edit(self):
        before = (await self.c.get("report")).json()["parts"]["Outcomes"]["Unique enquiries"]
        path = await self.submit()
        self.assertEqual(path, await self.submit())
        conflict = await self.c.post("intake", json={**self.form, "name": "Other person"})
        self.assertEqual(conflict.status_code, 409)
        after = (await self.c.get("report")).json()["parts"]["Outcomes"]["Unique enquiries"]
        self.assertEqual(after, before + 1)
        self.assertEqual(len((await self.c.get(path)).json()["messages"]), 2)
        action = {"op": "contact", "version": 1}
        self.assertEqual((await self.c.post(path, json=action)).status_code, 200)
        self.assertEqual((await self.c.post(path, json=action)).status_code, 409)

    async def test_entity_scope_and_withdrawal(self):
        path = await self.submit()
        recipient = {"X-Demo-Role": "dr-rao"}

        async def check(code):
            res = await self.c.get(path, headers=recipient)
            self.assertEqual(res.status_code, code)
            if code == 200:
                self.assertEqual(res.json()["note"], "")
                self.assertEqual(res.json()["messages"], [])

        await check(403)
        for idx, op in enumerate(["decline", "grant", "accept", "withdraw"]):
            res = await self.c.post(path, json={"version": idx + 1, "op": op, "value": "dr-rao"})
            self.assertEqual(res.status_code, 200)
            await check(200 if op in ("grant", "accept") else 403)

    async def test_restricted_data_and_exports(self):
        await self.submit()
        self.assertEqual(
            (await self.c.get("enquiries", headers={"X-Demo-Role": "marketing"})).status_code, 403
        )
        res = await self.c.get("report?fmt=xlsx")
        book = load_workbook(BytesIO(res.content))
        cells = str(list(book.active.values))
        self.assertIn("Unique enquiries", cells)
        self.assertNotIn(self.form["contact"], cells)
        self.assertNotIn(self.form["name"], cells)
        self.assertTrue((await self.c.get("report?fmt=pdf")).content.startswith(b"%PDF"))

    async def test_draft_gate(self):
        with patch.object(assistant, "READY", False):
            res = await self.c.post(
                "assist", json={"mode": "content", "text": "Research enquiries", "lang": "Arabic"}
            )
        key = "drafts/" + str(res.json()["id"]) + "/"
        self.assertEqual((await self.c.post(key + "Scheduled")).status_code, 409)
        self.assertEqual(
            (await self.c.post(key + "Approved", headers={"X-Demo-Role": "marketing"})).status_code,
            403,
        )
        self.assertEqual((await self.c.post(key + "Rejected")).status_code, 200)
        self.assertEqual((await self.c.post(key + "Scheduled")).status_code, 409)

    async def test_after_hours_escalation(self):
        path = await self.submit()
        t = (await self.c.get(path)).json()["due"]
        with patch.object(main, "clock", return_value=t + 1):
            main.overdue()
            main.overdue()
        row = (await self.c.get(path)).json()
        self.assertTrue(row["escalated"])
        self.assertEqual(len([e for e in row["events"] if "Overdue" in e["text"]]), 1)

    async def test_no_permission(self):
        self.form.update(consent=False)
        self.assertEqual((await self.c.post("intake", json=self.form)).status_code, 422)
