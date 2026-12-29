import asyncio
import logging
from contextlib import asynccontextmanager, suppress
from pathlib import Path
from typing import Annotated, Literal

import psycopg
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from . import assistant
from .domain import (
    BRANDS,
    CHANNELS,
    DEFAULT_ASSIGNMENTS,
    KINDS,
    MARKETS,
    PRIVILEGED,
    ROLES,
    Intake,
    clock,
    log,
    make,
    permitted,
    require,
    scoped,
    seed,
    update,
)
from .report import export, summary

ROOT = Path(__file__).resolve().parents[1] / "frontend" / "dist"
Role = Annotated[str, Header(alias="X-Demo-Role")]


def connect():
    return psycopg.connect(connect_timeout=5)


def setup():
    with connect() as db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS enquiries(id int GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY, ticket text UNIQUE NOT NULL, info jsonb NOT NULL)"
        )
        db.execute(
            "CREATE TABLE IF NOT EXISTS drafts(id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, info jsonb NOT NULL)"
        )
        db.execute(
            """CREATE TABLE IF NOT EXISTS owner_assignments(
                id int PRIMARY KEY CHECK (id = 1),
                version int NOT NULL,
                rules jsonb NOT NULL
            )"""
        )
        db.execute(
            "INSERT INTO owner_assignments(id,version,rules) VALUES (1,1,%s) ON CONFLICT DO NOTHING",
            (Jsonb(DEFAULT_ASSIGNMENTS),),
        )
        if not db.execute("SELECT 1 FROM enquiries LIMIT 1").fetchone():
            with db.cursor() as cur:
                cur.executemany(
                    "INSERT INTO enquiries(ticket,info) VALUES (%s,%s)",
                    [(f"seed-{i}", Jsonb(r)) for i, r in enumerate(seed(clock()))],
                )


def overdue():
    t = clock()
    with connect() as db:
        rows = db.execute(
            """SELECT id,info FROM enquiries WHERE (info->>'due')::bigint < %s
                          AND info->>'escalated'='false' FOR UPDATE SKIP LOCKED""",
            (t,),
        ).fetchall()
        for key, r in rows:
            log(r, "Overdue · backup coordinator notified in demo inbox", t)
            r.update(escalated=True, version=r["version"] + 1)
            db.execute("UPDATE enquiries SET info=%s WHERE id=%s", (Jsonb(r), key))


async def scheduler():
    while True:
        try:
            await asyncio.to_thread(overdue)
        except psycopg.Error:
            logging.getLogger(__name__).warning("Task scan postponed. Database unavailable.")
        await asyncio.sleep(30)


@asynccontextmanager
async def lifespan(app):
    setup()
    overdue()
    task = asyncio.create_task(scheduler())
    yield
    task.cancel()
    with suppress(asyncio.CancelledError):
        await task


app = FastAPI(title="PROFS · fictional demo only", lifespan=lifespan)


@app.exception_handler(psycopg.Error)
async def db_error(req, exc):
    return JSONResponse(
        {"detail": "Database unavailable. Keep this form open and retry."}, status_code=503
    )


@app.get("/api/health")
def health():
    with connect() as db:
        db.execute("SELECT 1")
    return {"status": "ok"}


@app.get("/api/config")
def config():
    return {
        "brands": BRANDS,
        "markets": MARKETS,
        "kinds": KINDS,
        "sources": CHANNELS,
        "llm": assistant.info(),
    }


OwnerName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=64, pattern=r"^[^\p{Cc}]+$")
]


class OwnerAssignments(BaseModel):
    model_config = ConfigDict(extra="forbid")
    version: int = Field(ge=1, strict=True)
    rules: dict[str, dict[str, OwnerName]]


def assignment_settings(db):
    version, rules = db.execute("SELECT version,rules FROM owner_assignments WHERE id=1").fetchone()
    return {"version": version, "rules": rules}


@app.get("/api/owner-assignments")
def get_assignments(role: Role):
    require(role == "admin", "Administrator access required.", 403)
    with connect() as db:
        return {**assignment_settings(db), "defaults": DEFAULT_ASSIGNMENTS}


@app.post("/api/owner-assignments")
def save_assignments(settings: OwnerAssignments, role: Role):
    require(role == "admin", "Administrator access required.", 403)
    require(
        settings.rules.keys() == BRANDS.keys()
        and all(row.keys() == set(KINDS) for row in settings.rules.values()),
        "Provide one owner for every brand and enquiry type.",
    )
    with connect() as db:
        row = db.execute(
            """UPDATE owner_assignments SET rules=%s, version=version+1
               WHERE id=1 AND version=%s RETURNING version""",
            (Jsonb(settings.rules), settings.version),
        ).fetchone()
        require(row, "Another admin changed the rules. Reload before editing again.", 409)
    return {"version": row[0], "rules": settings.rules}


@app.post("/api/intake")
def intake(form: Intake):
    form.validate_fields()
    data = form.model_dump(exclude={"ticket"})
    with connect() as db:
        r = make(data, clock(), rules=assignment_settings(db)["rules"])
        key = db.execute(
            "INSERT INTO enquiries(ticket,info) VALUES (%s,%s) ON CONFLICT(ticket) DO NOTHING RETURNING id",
            (form.ticket, Jsonb(r)),
        ).fetchone()
        if not key:
            key = db.execute(
                "SELECT id,info FROM enquiries WHERE ticket=%s", (form.ticket,)
            ).fetchone()
            # A retry is safe. Never attribute changed form data to an old receipt.
            require(
                all(key[1].get(k) == v for k, v in data.items() if k != "consent"),
                "This receipt belongs to another submission. Open a fresh form.",
                409,
            )
    return {"id": key[0]}


def records():
    with connect() as db:
        return sorted(
            [dict(r, id=i) for i, r in db.execute("SELECT id,info FROM enquiries")],
            key=lambda r: (r["created"], r["id"]),
            reverse=True,
        )


@app.get("/api/enquiries")
def enquiries(role: Role):
    require(role in ROLES and role != "marketing", "Use aggregate reporting.", 403)
    items = []
    for r in records():
        if permitted(r, role):
            row = scoped(r, role)
            items.append(
                {k: v for k, v in row.items() if k not in ("contact", "note", "messages", "events")}
            )
    return items


@app.get("/api/enquiries/{key}")
def detail(key: int, role: Role):
    with connect() as db:
        row = db.execute("SELECT info FROM enquiries WHERE id=%s", (key,)).fetchone()
    require(row and permitted(row[0], role), "Enquiry unavailable in this view.", 403)
    return dict(scoped(row[0], role), id=key)


class Action(BaseModel):
    version: int
    op: str
    value: str | int | None = None


@app.post("/api/enquiries/{key}")
def change(key: int, a: Action, role: Role):
    with connect() as db:
        row = db.execute("SELECT info FROM enquiries WHERE id=%s FOR UPDATE", (key,)).fetchone()
        require(row, "Unknown enquiry.", 404)
        r = row[0]
        require(
            r["version"] == a.version,
            "Someone updated this enquiry. Open it again to refresh.",
            409,
        )
        rules = assignment_settings(db)["rules"] if a.op == "accept" else None
        update(r, a.op, a.value, role, clock(), rules=rules)
        db.execute("UPDATE enquiries SET info=%s WHERE id=%s", (Jsonb(r), key))
    return {"id": key}


@app.get("/api/report")
def report(
    days: int = 7,
    brand: str = "",
    fmt: Literal["json", "pdf", "xlsx"] = "json",
    role: str = "admin",
):
    require(role in PRIVILEGED or role == "marketing", "Reports are for the central team.", 403)
    require(days in (7, 14, 30) and (not brand or brand in BRANDS), "Invalid report filters.")
    data = summary(records(), days, brand)
    return data if fmt == "json" else export(data, fmt)


class Prompt(BaseModel):
    mode: Literal["classify", "chat", "content", "test"]
    text: str = Field(default="", max_length=500)
    lang: str = "English"
    brand: str = "dr-rao"


@app.post("/api/assist")
def ai(p: Prompt, role: Role):
    require(
        role in ROLES
        and (
            p.mode == "chat"
            or role == "admin"
            or (role == "marketing" and p.mode == "content")
            or (role == p.brand and p.mode == "classify")
        ),
        "Unavailable in this role.",
        403,
    )
    ans = assistant.assist(p.mode, p.text, p.lang, p.brand)
    if p.mode == "content":
        r = {
            "brand": p.brand,
            "topic": p.text,
            "lang": p.lang,
            "text": ans["output"],
            "via": ans["via"],
            "state": "Draft",
            "at": clock(),
        }
        with connect() as db:
            ans["id"] = db.execute(
                "INSERT INTO drafts(info) VALUES (%s) RETURNING id", (Jsonb(r),)
            ).fetchone()[0]
    return ans


@app.get("/api/drafts")
def drafts(role: Role):
    require(role in (*PRIVILEGED, "marketing"), "Restricted.", 403)
    with connect() as db:
        return [dict(r, id=i) for i, r in db.execute("SELECT id,info FROM drafts ORDER BY id DESC")]


@app.post("/api/drafts/{key}/{state}")
def review(key: int, state: Literal["Approved", "Rejected", "Scheduled"], role: Role):
    require(role == "admin", "Admin review required.", 403)
    with connect() as db:
        row = db.execute("SELECT info FROM drafts WHERE id=%s FOR UPDATE", (key,)).fetchone()
        require(row, "Draft unavailable.", 404)
        r = row[0]
        require(
            r["state"] == ("Approved" if state == "Scheduled" else "Draft"),
            "Review the exact draft before scheduling.",
            409,
        )
        r.update(state=state, updated=clock(), reviewer="Demo admin")
        if state == "Scheduled":
            r["scheduled"] = clock() + 86400
        db.execute("UPDATE drafts SET info=%s WHERE id=%s", (Jsonb(r), key))
    return r


app.mount("/assets", StaticFiles(directory=ROOT / "assets", check_dir=False), name="assets")


@app.get("/{path:path}", include_in_schema=False)
def web(path: str):
    if path.startswith("api/") or not (ROOT / "index.html").exists():
        raise HTTPException(404, "Unknown route or frontend not built.")
    return FileResponse(ROOT / "index.html", headers={"Cache-Control": "no-store"})
