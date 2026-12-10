"""تصدير الأسماء والإحصائيات إلى Excel و CSV."""
import csv
import io
from datetime import datetime
from zoneinfo import ZoneInfo

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill


def fmt_ts(ts, tz):
    if not ts:
        return ""
    return datetime.fromtimestamp(ts, ZoneInfo(tz)).strftime("%Y-%m-%d %H:%M")


def _sheet(wb, title, headers, rows):
    ws = wb.create_sheet(title)
    ws.sheet_view.rightToLeft = True
    ws.append(headers)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="1F6FEB")
        c.alignment = Alignment(horizontal="center")
    for r in rows:
        ws.append(r)
    for col in ws.columns:
        width = max(len(str(c.value)) if c.value is not None else 0 for c in col)
        ws.column_dimensions[col[0].column_letter].width = min(max(width + 3, 10), 45)
    ws.freeze_panes = "A2"
    return ws


def build_xlsx(board, referrals, winners, tz) -> bytes:
    wb = Workbook()
    wb.remove(wb.active)
    _sheet(
        wb, "المتصدرون",
        ["الترتيب", "المعرّف", "اليوزر", "الاسم", "النقاط", "منضمون صالحون", "قيد الانتظار", "غادروا",
         "إجمالي الدعوات", "حضور يومي", "تعليقات", "تفاعلات", "رابط الدعوة"],
        [[r["rank"], r["user_id"], r["username"] or "", r["full_name"], r["points"], r["valid_inv"],
          r["pending_inv"], r["left_inv"], r["total_inv"], r["checkins"], r["comments"], r["reactions"],
          r["invite_link"] or ""] for r in board],
    )
    _sheet(
        wb, "المنضمون",
        ["معرّف المنضم", "اسم المنضم", "يوزر المنضم", "معرّف المُحيل", "اسم المُحيل", "يوزر المُحيل",
         "وقت الانضمام", "الحالة", "وقت المغادرة"],
        [[r["invited_id"], r["invited_name"], r["invited_username"] or "", r["referrer_id"],
          r["referrer_name"] or "", r["referrer_username"] or "", fmt_ts(r["joined_at"], tz),
          "داخل القناة" if r["active"] else "غادر", fmt_ts(r["left_at"], tz)] for r in referrals],
    )
    _sheet(
        wb, "الفائزون",
        ["المركز", "المعرّف", "اليوزر", "الاسم", "النقاط", "الطريقة", "وقت السحب"],
        [[w["place"], w["user_id"], w["username"] or "", w["full_name"] or "", w["points"], w["method"],
          fmt_ts(w["drawn_at"], tz)] for w in winners],
    )
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def build_csv(referrals, tz) -> bytes:
    """CSV بترميز UTF-8 مع BOM ليفتح العربي صحيحاً في Excel."""
    s = io.StringIO()
    w = csv.writer(s)
    w.writerow(["invited_id", "invited_name", "invited_username", "referrer_id", "referrer_name",
                "joined_at", "status", "left_at"])
    for r in referrals:
        w.writerow([r["invited_id"], r["invited_name"], r["invited_username"] or "", r["referrer_id"],
                    r["referrer_name"] or "", fmt_ts(r["joined_at"], tz),
                    "active" if r["active"] else "left", fmt_ts(r["left_at"], tz)])
    return ("﻿" + s.getvalue()).encode("utf-8")
