"""Workflow rules and the synthetic dataset. Times are Unix seconds."""

import random
import time
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

IST = timezone(timedelta(hours=5, minutes=30))
BRANDS = {
    "dr-rao": "Dr Rao Medical Center",
    "bscf": "Bangalore Stem Cell Foundation",
    "celldna": "CellDNA India",
}
MARKETS = {
    "UAE": ["Dubai", "Abu Dhabi", "Sharjah"],
    "Saudi Arabia": ["Riyadh", "Jeddah", "Dammam"],
    "Qatar": ["Doha"],
    "Kuwait": ["Kuwait City"],
    "Bahrain": ["Manama"],
    "Oman": ["Muscat", "Salalah"],
}
DESKS = {
    "Research": "Research desk",
    "Partnership": "Business desk",
    "Clinical question": "Clinical reviewer",
    "General": "Manual review",
}
KINDS = ["Consultation", *DESKS]
OWNERS = {"dr-rao": "Ananya Rao", "bscf": "Kiran Das", "celldna": "Maya Shah"}
DEFAULT_ASSIGNMENTS = {
    brand: {"Consultation": coordinator, **DESKS} for brand, coordinator in OWNERS.items()
}
CHANNELS = ["Google Organic", "WhatsApp", "Referral", "Instagram", "Direct", "LinkedIn"]
PRIVILEGED = ("admin", "management")
ROLES = [*PRIVILEGED, "marketing", *BRANDS]
DAY = 86400


def require(ok, msg, status=422):
    if not ok:
        raise HTTPException(status, msg)


def clock():
    return int(time.time())


def start_day(t):
    return int(
        datetime.fromtimestamp(t, IST)
        .replace(hour=0, minute=0, second=0, microsecond=0)
        .timestamp()
    )


def staff_due(t):
    """Two staffed hours. This demo uses Mon–Fri, 09:00–18:00 IST."""
    left = 7200
    while True:
        d = start_day(t)
        if datetime.fromtimestamp(d, IST).weekday() < 5:
            t = max(t, d + 9 * 3600)
            used = min(left, max(0, d + 18 * 3600 - t))
            left -= used
            if not left:
                return t + used
        t = d + DAY


def owner(brand, kind, rules=None):
    return (rules or DEFAULT_ASSIGNMENTS)[brand][kind]


class Intake(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    ticket: str = Field(min_length=12, max_length=80, pattern=r"^[\w-]+$")
    origin: str
    name: str = Field(min_length=2, max_length=64)
    contact: str = Field(min_length=5, max_length=90)
    country: str
    city: str
    lang: str
    source: str
    campaign: str = Field(default="", max_length=64)
    kind: str
    note: str = Field(default="", max_length=500)
    consent: bool = Field(strict=True)

    @field_validator("name", "contact", "campaign", "note")
    @classmethod
    def clean(cls, s):
        if "\x00" in s:
            raise ValueError("Invalid text")
        return s

    def validate_fields(self):
        require(
            self.origin in BRANDS and self.city in MARKETS.get(self.country, []),
            "Choose a valid brand and market.",
        )
        require(
            self.lang in ("English", "Arabic") and self.kind in KINDS and self.source in CHANNELS,
            "Check language, type and channel.",
        )
        require(self.consent, "Contact permission is required for this fictional enquiry.")
        require(
            "@" in self.contact or sum(c.isdigit() for c in self.contact) >= 5,
            "Enter a fictional email or phone number.",
        )


def log(r, text, t, actor="System"):
    r["events"].append({"text": text, "at": t, "actor": actor})


def make(data, t, *, rules=None):
    r = {
        **data,
        "created": t,
        "brand": data["origin"],
        "owner": owner(data["origin"], data["kind"], rules),
        "version": 1,
        "stage": "New",
        "qualified": False,
        "first": None,
        "due": staff_due(t),
        "task": "First response",
        "escalated": False,
        "ref": None,
        "events": [],
        "messages": [],
        "appt": None,
        "attended": False,
        "paid": 0,
        "reason": "",
        "consent": True,
        "withdrawn": False,
    }
    log(r, "Enquiry received · contact permission v1 recorded", t)
    log(r, "Assigned to " + r["owner"], t)
    if r["source"] == "WhatsApp":
        ack = (
            "تم استلام استفسارك. سيتابعه فريق التنسيق."
            if r["lang"] == "Arabic"
            else "We received your enquiry. A coordinator will follow up."
        )
        r["messages"] = [
            {"at": t, "in": True, "text": r["note"] or r["kind"]},
            {"at": t, "in": False, "text": ack},
        ]
        log(r, "Simulated acknowledgement", t)
    return r


def permitted(r, role):
    return (
        role in PRIVILEGED
        or role in (r["brand"], r["origin"])
        or (r["ref"] and r["ref"]["to"] == role and r["ref"]["state"] == "Pending")
    )


def scoped(r, role):
    """Receiving teams get limited contact data and no originating notes or conversations."""
    if role in PRIVILEGED or role == r["origin"]:
        return r
    return {
        **r,
        "city": "",
        "note": "",
        "campaign": "",
        "messages": [],
        "events": [],
        "contact": r["contact"] if r["consent"] else "",
        "restricted": True,
    }


def update(r, op, v, role, t, *, rules=None):
    require(role != "marketing" and permitted(r, role), "Restricted enquiry", 403)
    require(role != "management", "This view is read only.", 403)
    admin = role == "admin"
    ref = r["ref"]
    dest = ref and ref["to"]
    active = r["consent"] and r["stage"] != "Closed"
    team = admin or role == r["brand"]
    actor = BRANDS.get(role, "Demo admin")

    def assign_task(label, due):
        r.update(task=label, due=due, escalated=False)

    def replied():
        if not r["first"]:
            r.update(first=t, stage="Contacted")
            assign_task("Follow up", t + DAY)

    if op == "withdraw":
        require(r["consent"] and (team or role == r["origin"]), "Cannot withdraw here.", 403)
        r.update(
            consent=False,
            withdrawn=True,
            stage="Closed",
            reason="Permission withdrawn",
            brand=r["origin"],
            owner="Privacy desk",
            appt=None if not r["attended"] else r["appt"],
        )
        if ref:
            ref["state"] = "Withdrawn"
        assign_task("", None)
        text = "Permission withdrawn · sharing and outreach stopped · privacy review assigned"
    elif op == "privacy":
        require(
            admin and r["withdrawn"] and not r.get("reviewed"), "Privacy review unavailable.", 403
        )
        r["reviewed"] = t
        text = "Privacy follow-up recorded"
    else:
        require(active, "This enquiry is closed.", 409)
        if op == "accept":
            require(
                ref and ref["state"] == "Pending" and (admin or role == dest),
                "No approved transfer to accept.",
                403,
            )
            ref.update(state="Accepted", accepted=t)
            r.update(brand=dest, owner=owner(dest, r["kind"], rules))
            assign_task("Confirm handoff", staff_due(t))
            text = f"Handoff accepted by {BRANDS[dest]} · Assigned to {r['owner']}"
        else:
            require(team, "Only the current team can do that.", 403)
            if op in ("grant", "decline"):
                require(
                    v in BRANDS
                    and v != r["origin"]
                    and not r["appt"]
                    and (not ref or ref["state"] == "Declined"),
                    "Choose a different destination before booking.",
                )
                state = "Pending" if op == "grant" else "Declined"
                r["ref"] = {"to": v, "state": state, "at": t}
                text = (
                    "Referral permission granted v1 · awaiting "
                    if op == "grant"
                    else "Referral refused · no sharing with "
                ) + BRANDS[v]
            elif op == "cancel":
                require(ref and ref["state"] == "Pending", "No pending referral.")
                ref["state"] = "Declined"
                text = "Pending handoff cancelled · sharing stopped"
            elif op in ("contact", "qualify"):
                require(not r["appt"], "Already booked.")
                replied()
                if op == "qualify":
                    require(
                        r["kind"] == "Consultation", "Only consultation enquiries can be qualified."
                    )
                    r.update(stage="Qualified", qualified=True)
                    text = "Coordinator confirmed a qualified enquiry and next step"
                else:
                    assign_task("Follow up", t + DAY)
                    text = "Contact recorded · follow-up due in 24 hours"
            elif op == "schedule":
                require(
                    isinstance(v, int) and t < v < t + 366 * DAY,
                    "Select a future time within one year.",
                )
                assign_task("Follow up", v)
                text = "Follow-up scheduled"
            elif op == "done":
                require(r["due"], "No task is pending.")
                if not r["first"]:
                    replied()
                else:
                    assign_task("", None)
                text = "Task completed by coordinator"
            elif op == "book":
                require(
                    r["kind"] == "Consultation"
                    and not r["attended"]
                    and not (ref and ref["state"] == "Pending"),
                    "Complete the handoff before booking a consultation.",
                )
                require(
                    isinstance(v, int) and t < v < t + 366 * DAY,
                    "Select a future time within one year.",
                )
                replied()
                r.update(appt=v, stage="Booked")
                assign_task("Appointment check-in", v)
                text = "Consultation booked"
            elif op == "attend":
                require(r["appt"] and not r["attended"], "Book a consultation first.")
                r.update(stage="Attended", attended=True)
                assign_task("Post-visit follow-up", t + DAY)
                text = "Attendance recorded (simulation)"
            elif op == "pay":
                require(
                    admin and r["attended"] and not r["paid"],
                    "Admin confirmation after attendance required.",
                    403,
                )
                require(isinstance(v, int) and 0 < v <= 10000000, "Enter a positive INR amount.")
                r.update(paid=v, stage="Converted", paid_by=r["brand"])
                assign_task("", None)
                text = f"Demo payment recorded · INR {v:,}"
            elif op == "close":
                require(
                    v in ("Completed", "No response", "Out of scope", "Declined"),
                    "Choose a closure reason.",
                )
                r.update(stage="Closed", reason=v)
                if ref and ref["state"] == "Pending":
                    ref["state"] = "Declined"
                if not r["attended"]:
                    r["appt"] = None
                assign_task("", None)
                text = "Closed · " + v
            elif op in ("reply", "inbound"):
                require(
                    r["source"] == "WhatsApp" and role in ("admin", r["origin"]),
                    "Chat unavailable.",
                    403,
                )
                require(isinstance(v, str) and 0 < len(v.strip()) <= 500, "Use 1–500 characters.")
                r["messages"].append({"at": t, "in": op == "inbound", "text": v.strip()})
                if op == "reply":
                    replied()
                    assign_task("Follow up", t + DAY)
                else:
                    assign_task("Reply to message", staff_due(t))
                text = "Simulated WhatsApp " + ("reply" if op == "reply" else "message received")
            else:
                raise HTTPException(422, "Unknown action")
    log(r, text, t, actor)
    r["version"] += 1


def seed(t):
    rng = random.Random(4307)
    first = [
        "Mariam",
        "Omar",
        "Layla",
        "Rami",
        "Aisha",
        "Rashid",
        "Noor",
        "Zain",
        "Sara",
        "Sami",
        "Huda",
        "Yusuf",
        "Reem",
        "Farah",
        "Khalid",
        "Amira",
        "Hassan",
        "Zoya",
        "Faisal",
        "Dania",
        "Idris",
        "Salma",
    ]
    last = [
        "Haddad",
        "Saleh",
        "Nasser",
        "Aziz",
        "Mansour",
        "Qasim",
        "Alami",
        "Malik",
        "Al-Khalil",
        "Saeed",
        "Zaki",
        "Hamdan",
        "Abbas",
        "Daoud",
        "Ali",
        "Nouri",
        "Khalil",
        "Amin",
    ]
    for age in range(59, -1, -1):
        count = rng.randint(3, 10) + (2 if age < 30 else 0)
        for j in range(count):
            at = min(
                t - 180 - j * 750,
                start_day(t) + 3600 * 8 + j * 3000 + rng.randint(1, 1080) - age * DAY,
            )
            brand = rng.choices(list(BRANDS), [51, 29, 20])[0]
            country = rng.choices(list(MARKETS), [34, 25, 14, 10, 7, 10])[0]
            kind = rng.choice(
                {
                    "dr-rao": ["Consultation"] * 7 + ["General"],
                    "bscf": ["Research", "Research", "Consultation"],
                    "celldna": ["Partnership", "Consultation"],
                }[brand]
            )
            r = make(
                {
                    "name": rng.choice(first) + " " + rng.choice(last),
                    "country": country,
                    "city": rng.choice(MARKETS[country]),
                    "contact": f"demo{age:02}{j:02}@example.org",
                    "lang": rng.choice(["English", "Arabic"]),
                    "origin": brand,
                    "kind": kind,
                    "campaign": "GCC pilot",
                    "source": rng.choice(CHANNELS),
                    "note": {
                        "Consultation": "Please help me arrange a consultation.",
                        "Research": "Our team would like to discuss a research collaboration.",
                        "Partnership": "We would like to arrange an institutional meeting.",
                        "General": "How can I contact the team?",
                    }[kind],
                },
                at,
            )

            def run(op, v=None, offset=60, r=r, at=at):
                update(r, op, v, "admin", at + offset)

            if age <= 2 and j == 1:
                run("grant", "dr-rao" if brand != "dr-rao" else "bscf")
                if age:
                    run("accept", offset=100)
            if age > 2 or j % 3 == 2:
                run("contact", offset=120)
                if kind == "Consultation" and rng.random() < 0.72:
                    run("qualify", offset=145)
                    if rng.random() < 0.73:
                        visit = at + 4 * DAY
                        run("book", visit, 160)
                        if visit < t - 300:
                            run("attend", offset=4 * DAY)
                            if rng.random() < 0.76:
                                run("pay", rng.choice([2500, 4000, 6000, 8000]), 4 * DAY + 120)
                if age > 6 or (age > 2 and not r["appt"] and j % 2):
                    run(
                        "close",
                        "Completed" if r["paid"] or kind != "Consultation" else "No response",
                        min(age * DAY - 1800, 5 * DAY),
                    )
            yield r
