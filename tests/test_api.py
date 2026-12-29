"""Integration checks in a disposable schema, isolated from the demo workspace."""

import os
import unittest
import uuid
from copy import deepcopy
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

    async def test_assignment_rules(self):
        path = "owner-assignments"
        settings = (await self.c.get(path)).json()
        self.assertEqual(settings["rules"], settings["defaults"])
        self.form["kind"] = "Research"
        original = await self.submit()
        rules = settings["rules"]
        rules["celldna"]["Research"] = "  Research intake  "
        rules["dr-rao"]["Research"] = "فريق البحث"
        rules["bscf"]["Consultation"] = "Visit team"
        payload = {"version": settings["version"], "rules": rules}
        saved = await self.c.post(path, json=payload)
        self.assertEqual(saved.status_code, 200)
        self.assertEqual((await self.c.post(path, json=payload)).status_code, 409)
        main.setup()  # Restarting the demo must preserve the administrator's changes.
        self.assertEqual((await self.c.get(path)).json()["rules"], saved.json()["rules"])

        self.assertEqual(await self.submit(), original)
        self.assertEqual((await self.c.get(original)).json()["owner"], "Research desk")
        self.form.update(ticket=uuid.uuid4().hex)
        new = await self.submit()
        record = (await self.c.get(new)).json()
        self.assertEqual(record["owner"], "Research intake")
        self.assertIn("Assigned to Research intake", [e["text"] for e in record["events"]])
        self.form.update(ticket=uuid.uuid4().hex, origin="bscf", kind="Consultation")
        self.assertEqual((await self.c.get(await self.submit())).json()["owner"], "Visit team")

        for version, op, owner in [
            (1, "grant", "Research desk"),
            (2, "accept", "فريق البحث"),
            (3, "withdraw", "Privacy desk"),
        ]:
            action = {"version": version, "op": op, "value": "dr-rao"}
            self.assertEqual((await self.c.post(original, json=action)).status_code, 200)
            self.assertEqual((await self.c.get(original)).json()["owner"], owner)

        reset = {"version": saved.json()["version"], "rules": settings["defaults"]}
        self.assertEqual((await self.c.post(path, json=reset)).status_code, 200)
        self.assertEqual((await self.c.get(new)).json()["owner"], "Research intake")

    async def test_assignment_permissions_and_validation(self):
        path = "owner-assignments"
        settings = (await self.c.get(path)).json()
        payload = {"version": settings["version"], "rules": settings["rules"]}
        for role in ["marketing", "management", *main.BRANDS]:
            headers = {"X-Demo-Role": role}
            self.assertEqual((await self.c.get(path, headers=headers)).status_code, 403)
            res = await self.c.post(path, headers=headers, json=payload)
            self.assertEqual(res.status_code, 403)
        for name in ["", "   ", "a" * 65, "two\nlines", None]:
            invalid = deepcopy(payload)
            invalid["rules"]["bscf"]["General"] = name
            self.assertEqual((await self.c.post(path, json=invalid)).status_code, 422)
        for brand, kind in [("bscf", None), ("celldna", "Research")]:
            invalid = deepcopy(payload)
            row = invalid["rules"][brand] if kind else invalid["rules"]
            row["unknown"] = row.pop(kind or brand)
            self.assertEqual((await self.c.post(path, json=invalid)).status_code, 422)
        self.assertEqual((await self.c.get(path)).json(), settings)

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
