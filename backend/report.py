from collections import Counter
from datetime import datetime
from io import BytesIO

from fastapi.responses import Response
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from reportlab.pdfgen.canvas import Canvas

from .domain import BRANDS, DAY, IST, clock, start_day


def summary(records, days, brand=""):
    end = start_day(clock()) + DAY
    rows = [
        r
        for r in records
        if end - days * DAY <= r["created"] < end and (not brand or r["origin"] == brand)
    ]

    def day(t):
        return datetime.fromtimestamp(t, IST).strftime("%d %b %Y")

    periods = day(end - days * DAY) + " - " + day(end - 1)
    parts = {
        "Outcomes": {
            "Unique enquiries": len(rows),
            "Qualified consultations": sum(r["qualified"] for r in rows),
            "Bookings retained": sum(bool(r["appt"]) for r in rows),
            "Attended": sum(r["attended"] for r in rows),
            "Paid conversions": sum(bool(r["paid"]) for r in rows),
            "Simulated revenue (INR)": sum(r["paid"] for r in rows),
            "Open follow-ups": sum(bool(r["due"]) for r in rows),
            "Overdue follow-ups": sum(bool(r["due"] and r["due"] < clock()) for r in rows),
            "Referrals accepted": sum(
                bool(r["ref"] and r["ref"]["state"] == "Accepted") for r in rows
            ),
        },
        "Origin": {b: sum(r["origin"] == k for r in rows) for k, b in BRANDS.items()},
        "Revenue by delivering brand (INR)": {
            b: sum(r["paid"] for r in rows if r.get("paid_by") == k) for k, b in BRANDS.items()
        },
        "Channel": dict(Counter(r["source"] for r in rows)),
        "Market": dict(Counter(r["country"] for r in rows)),
    }
    return {"period": periods, "parts": parts, "brand": BRANDS.get(brand, "All brands")}


def export(data, fmt):
    stream = BytesIO()
    title = "PROFS   /   Enquiry report"
    sub = data["period"] + "    |    " + data["brand"] + "    |    IST"
    note = "Fictional data only. Outcomes grouped by enquiry creation date. Transfers counted once."
    if fmt == "xlsx":
        book = Workbook()
        sheet = book.active
        sheet.title = "Enquiries"
        for col, width in zip("ABC", [41, 38, 18]):
            sheet.column_dimensions[col].width = width
        for text in [title, sub, note]:
            sheet.append([text])
            sheet.merge_cells(
                start_row=sheet.max_row, start_column=1, end_row=sheet.max_row, end_column=3
            )
        sheet.append(["Group", "Metric", "Value"])
        for section, entries in data["parts"].items():
            for metric, value in entries.items():
                sheet.append([section, metric, value])
        for row in sheet.rows:
            for c in row:
                if c.row in [1, 4]:
                    c.fill = PatternFill("solid", fgColor="103748")
                    c.font = Font(color="FFFFFF", bold=True)
                elif c.row > 4 and c.row % 2:
                    c.fill = PatternFill("solid", fgColor="E2F6F1")
        sheet.freeze_panes = "A5"
        sheet.auto_filter.ref = "A4:C" + str(sheet.max_row)
        book.save(stream)
        mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        p = Canvas(stream, pagesize=(595, 842))
        p.setTitle(title)
        p.setFillColorRGB(0.06, 0.17, 0.24)
        p.rect(0, 745, 595, 97, fill=1, stroke=0)
        p.setFillColorRGB(1, 1, 1)
        p.setFont("Helvetica-Bold", 19)
        p.drawString(40, 798, title)
        p.setFont("Helvetica", 10)
        p.drawString(40, 770, sub)
        y = 715
        for section, entries in data["parts"].items():
            p.setFillColorRGB(0.02, 0.43, 0.39)
            p.setFont("Helvetica-Bold", 12)
            p.drawString(40, y, section)
            y -= 18
            p.setFillColorRGB(0.10, 0.2, 0.3)
            p.setFont("Helvetica", 10)
            for metric, value in entries.items():
                p.drawString(48, y, metric)
                p.drawRightString(545, y, f"{value:,}")
                y -= 16
            y -= 12
        p.drawString(40, 32, note)
        p.save()
        mime = "application/pdf"
    return Response(
        stream.getvalue(),
        media_type=mime,
        headers={"Content-Disposition": f'attachment; filename="PROFS-report.{fmt}"'},
    )
