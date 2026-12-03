#!/usr/bin/env python3
"""
Custom Development & Portal API Server for Techno India University Website
Serves static assets and automatically records student portal submissions into both
Excel CSV (student_portal_submissions.csv) and Native Excel Workbook (student_portal_submissions.xlsx).
"""

import sys
import os
import re
import json
import csv
import io
import posixpath
import zipfile
import subprocess
import threading
import urllib.parse
import urllib.request
from datetime import datetime
from http.server import HTTPServer, SimpleHTTPRequestHandler

PORT = 8000
MAX_POST_BYTES = 1_048_576
FILE_LOCK = threading.Lock()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_FILE = os.path.join(BASE_DIR, "student_portal_submissions.csv")
XLSX_FILE = os.path.join(BASE_DIR, "student_portal_submissions.xlsx")
CONFIG_FILE = os.path.join(BASE_DIR, "portal_config.json")
PRIVATE_FILES = {"/server.py", "/portal_config.json"}

CSV_HEADERS = [
    "Timestamp",
    "Submission Type",
    "Reference ID",
    "Full Name",
    "Email Address",
    "Phone Number",
    "Program of Interest",
    "City / State",
    "Subject / Message"
]

SAMPLE_SUBMISSIONS = [
    {
        "time": "2026-11-28 01:02:14",
        "type": "Admission Inquiry",
        "refId": "TIU-ADM-883192",
        "name": "Aarav Banerjee",
        "email": "aarav.banerjee@gmail.com",
        "phone": "+91 98300 12345",
        "program": "B.Tech Computer Science & Engineering (AI & ML)",
        "city": "Kolkata, WB",
        "message": "Interested in 2025-26 admission, WBJEE counseling cutoff ranks, and hostel facilities."
    },
    {
        "time": "2026-11-28 01:12:45",
        "type": "Admission Inquiry",
        "refId": "TIU-ADM-912401",
        "name": "Priyanka Sen",
        "email": "priyanka.sen@outlook.com",
        "phone": "+91 94331 55678",
        "program": "Master of Business Administration (MBA Dual Specialization)",
        "city": "Siliguri, WB",
        "message": "CAT score 88.5 percentile. Inquiring regarding interview rounds and corporate scholarship criteria."
    },
    {
        "time": "2026-11-28 01:25:30",
        "type": "Helpline Callback",
        "refId": "TIU-CALL-440192",
        "name": "Rohit Kumar Sharma",
        "email": "rohit.sharma88@yahoo.com",
        "phone": "+91 91234 67890",
        "program": "Master of Computer Applications (MCA)",
        "city": "Patna, Bihar",
        "message": "Requested counseling callback for eligibility and lateral entry guidelines."
    },
    {
        "time": "2026-11-28 01:38:12",
        "type": "Admission Inquiry",
        "refId": "TIU-ADM-776219",
        "name": "Ananya Mukherjee",
        "email": "ananya.mukherjee@gmail.com",
        "phone": "+91 98312 99881",
        "program": "Bachelor of Pharmacy (B.Pharm)",
        "city": "Durgapur, WB",
        "message": "Inquiring about PCI approval, laboratory facilities, and internship tie-ups with pharmaceutical firms."
    },
    {
        "time": "2026-11-28 01:44:05",
        "type": "General Inquiry",
        "refId": "TIU-CNT-332910",
        "name": "Debashis Roy",
        "email": "debashis.roy@gmail.com",
        "phone": "+91 97482 11223",
        "program": "B.Sc (Hons) Biotechnology",
        "city": "Bhubaneswar, Odisha",
        "message": "Need details on research lab infrastructure, DST funded projects, and faculty mentorship."
    }
]

def escape_xml(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

def sanitize_cell(val):
    """Neutralize spreadsheet formula injection while preserving phone numbers like +91 ..."""
    s = str("" if val is None else val)
    if s and (s[0] in ("=", "@", "\t", "\r") or (s[0] in ("+", "-") and not re.match(r"^\+\d[\d\s-]*$", s))):
        return "'" + s
    return s

def col_letter(col_idx):
    result = ""
    while col_idx > 0:
        col_idx, rem = divmod(col_idx - 1, 26)
        result = chr(65 + rem) + result
    return result

def generate_xlsx_from_csv():
    """Generates a valid Microsoft Excel .xlsx workbook from the CSV submissions."""
    if not os.path.exists(CSV_FILE):
        return

    rows = []
    with open(CSV_FILE, "r", encoding="utf-8-sig") as f:
        reader = csv.reader(f)
        for r in reader:
            if r:
                rows.append(r)

    if not rows:
        return

    headers = rows[0]
    data_rows = rows[1:]

    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>"""

    rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""

    wb_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""

    workbook = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Student Submissions" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>"""

    styles = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><name val="Calibri"/><sz val="11"/></font>
    <font><b/><color rgb="FFFFFFFF"/><name val="Calibri"/><sz val="11"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0A2540"/></patternFill></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>"""

    sheet_rows = []
    # Header row with style 1 (Bold White font on Dark Blue background)
    h_cells = []
    for col_idx, h in enumerate(headers, start=1):
        ref = f"{col_letter(col_idx)}1"
        h_cells.append(f"""<c r="{ref}" t="inlineStr" s="1"><is><t>{escape_xml(h)}</t></is></c>""")
    sheet_rows.append(f"""<row r="1" ht="24" customHeight="1">{"".join(h_cells)}</row>""")

    # Data rows
    for row_idx, r in enumerate(data_rows, start=2):
        r_cells = []
        for col_idx, val in enumerate(r, start=1):
            ref = f"{col_letter(col_idx)}{row_idx}"
            r_cells.append(f"""<c r="{ref}" t="inlineStr"><is><t>{escape_xml(sanitize_cell(val))}</t></is></c>""")
        sheet_rows.append(f"""<row r="{row_idx}">{"".join(r_cells)}</row>""")

    sheet = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    {"".join(sheet_rows)}
  </sheetData>
</worksheet>"""

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", content_types)
        z.writestr("_rels/.rels", rels)
        z.writestr("xl/_rels/workbook.xml.rels", wb_rels)
        z.writestr("xl/workbook.xml", workbook)
        z.writestr("xl/styles.xml", styles)
        z.writestr("xl/worksheets/sheet1.xml", sheet)

    tmp_xlsx = XLSX_FILE + ".tmp"
    with open(tmp_xlsx, "wb") as f:
        f.write(buf.getvalue())
    os.replace(tmp_xlsx, XLSX_FILE)

def ensure_files_initialized():
    """Initializes CSV and XLSX with header and sample student entries if empty."""
    with FILE_LOCK:
        is_new = not os.path.exists(CSV_FILE) or os.path.getsize(CSV_FILE) < 50
        if is_new:
            with open(CSV_FILE, "w", newline="", encoding="utf-8-sig") as f:
                writer = csv.writer(f)
                writer.writerow(CSV_HEADERS)
                for s in SAMPLE_SUBMISSIONS:
                    writer.writerow([
                        s["time"],
                        s["type"],
                        s["refId"],
                        s["name"],
                        s["email"],
                        s["phone"],
                        s["program"],
                        s["city"],
                        s["message"]
                    ])
        if is_new or not os.path.exists(XLSX_FILE):
            generate_xlsx_from_csv()

def load_config():
    default_cfg = {
        "accepting_submissions": True,
        "closed_message": "Admissions and inquiries are currently closed for new submissions.",
        "google_id": "ujjwal316198@gmail.com",
        "google_webhook_url": "https://formsubmit.co/ajax/ujjwal316198@gmail.com",
        "notify_desktop": True,
        "notify_sound": True,
        "notify_email": True
    }
    if os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                saved = json.load(f)
                default_cfg.update(saved)
        except Exception:
            pass
    return default_cfg

def save_config(new_cfg):
    with FILE_LOCK:
        cfg = load_config()
        cfg.update(new_cfg)
        try:
            tmp_cfg = CONFIG_FILE + ".tmp"
            with open(tmp_cfg, "w", encoding="utf-8") as f:
                json.dump(cfg, f, indent=2)
            os.replace(tmp_cfg, CONFIG_FILE)
        except Exception as e:
            print(f"Error saving config: {e}")
        return cfg

def send_desktop_notification(title, message):
    cfg = load_config()
    if not cfg.get("notify_desktop", True):
        return

    def _notify():
        try:
            clean_title = " ".join(str(title).splitlines()).replace("\\", "\\\\").replace('"', '\\"')
            clean_msg = " ".join(str(message).splitlines()).replace("\\", "\\\\").replace('"', '\\"')
            script = f'display notification "{clean_msg}" with title "{clean_title}" sound name "Glass"'
            subprocess.run(["osascript", "-e", script], capture_output=True, timeout=5)
        except Exception as e:
            print(f"[DESKTOP NOTIFICATION NOTE] {e}")

    threading.Thread(target=_notify, daemon=True).start()

def forward_to_google_webhook(payload):
    cfg = load_config()
    webhook_url = cfg.get("google_webhook_url", "").strip()
    if not webhook_url:
        return

    def _send():
        try:
            clean_payload = dict(payload)
            headers = {"Content-Type": "application/json"}
            if "formsubmit.co" in webhook_url:
                clean_payload["_subject"] = f"🎓 [TIU New Lead] {payload.get('name', 'Student')} — {payload.get('program', 'Inquiry')}"
                clean_payload["_template"] = "table"
                clean_payload["_captcha"] = "false"
                headers.update({
                    "Accept": "application/json",
                    "Origin": "http://localhost:8000",
                    "Referer": "http://localhost:8000/",
                    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
                })

            req = urllib.request.Request(
                webhook_url,
                data=json.dumps(clean_payload).encode("utf-8"),
                headers=headers
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                print(f"[GOOGLE SYNC] Dispatched lead to Webhook ({cfg.get('google_id')}): status {resp.status}")
        except Exception as e:
            print(f"[GOOGLE SYNC NOTE] {e}")

    threading.Thread(target=_send, daemon=True).start()

def append_submission_to_sheets(entry):
    ensure_files_initialized()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    row = [
        timestamp,
        sanitize_cell(entry.get("type", "Admission Inquiry")),
        sanitize_cell(entry.get("refId", f"TIU-{datetime.now().strftime('%y%m%d%H%M')}")),
        sanitize_cell(entry.get("name", "Student")),
        sanitize_cell(entry.get("email", "")),
        sanitize_cell(entry.get("phone", "")),
        sanitize_cell(entry.get("program", "")),
        sanitize_cell(entry.get("city", "")),
        sanitize_cell(entry.get("message", ""))
    ]
    with FILE_LOCK:
        with open(CSV_FILE, "a", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f)
            writer.writerow(row)
        generate_xlsx_from_csv()

    # Trigger instant real-time notifications
    lead_name = entry.get("name", "New Candidate")
    lead_prog = entry.get("program") or entry.get("type", "Admission Inquiry")
    send_desktop_notification(
        title="🎓 New TIU Lead Received!",
        message=f"{lead_name} ({entry.get('phone', 'No Phone')}) - {lead_prog}"
    )
    forward_to_google_webhook(entry)

    return row

class PortalHTTPRequestHandler(SimpleHTTPRequestHandler):
    def _is_private_path(self, clean_path):
        decoded = urllib.parse.unquote(clean_path)
        norm = posixpath.normpath(decoded)
        parts = [p for p in norm.split("/") if p]
        return any(p.startswith(".") for p in parts) or norm in PRIVATE_FILES

    def _send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        raw_len = self.headers.get("Content-Length", "0")
        try:
            content_length = int(raw_len)
        except ValueError:
            self._send_json(400, {"status": "error", "message": "Invalid Content-Length header"})
            return None
        if content_length < 0 or content_length > MAX_POST_BYTES:
            self._send_json(413, {"status": "error", "message": "Request body too large or invalid"})
            return None
        post_body = self.rfile.read(content_length) if content_length else b""
        if not post_body:
            return {}
        try:
            data = json.loads(post_body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(400, {"status": "error", "message": "Malformed JSON payload"})
            return None
        if not isinstance(data, dict):
            self._send_json(400, {"status": "error", "message": "JSON payload must be an object"})
            return None
        return data

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_HEAD(self):
        clean_path = self.path.split("?")[0]
        if self._is_private_path(clean_path):
            self.send_error(403, "Forbidden")
            return
        if clean_path in ["/api/export-submissions-xlsx", "/api/export-submissions.xlsx"]:
            ensure_files_initialized()
            with FILE_LOCK:
                file_len = os.path.getsize(XLSX_FILE) if os.path.exists(XLSX_FILE) else 0
            self.send_response(200)
            self.send_header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
            self.send_header("Content-Disposition", 'attachment; filename="student_portal_submissions.xlsx"')
            self.send_header("Content-Length", str(file_len))
            self.end_headers()
            return

        if clean_path in ["/api/export-submissions", "/api/export-submissions-csv", "/api/export-submissions.csv"]:
            ensure_files_initialized()
            with FILE_LOCK:
                file_len = os.path.getsize(CSV_FILE) if os.path.exists(CSV_FILE) else 0
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="student_portal_submissions.csv"')
            self.send_header("Content-Length", str(file_len))
            self.end_headers()
            return
        super().do_HEAD()

    def do_GET(self):
        clean_path = self.path.split("?")[0]
        if self._is_private_path(clean_path):
            self.send_error(403, "Forbidden")
            return
        
        # Native Excel .XLSX download
        if clean_path in ["/api/export-submissions-xlsx", "/api/export-submissions.xlsx"]:
            ensure_files_initialized()
            try:
                with FILE_LOCK:
                    with open(XLSX_FILE, "rb") as f:
                        content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                self.send_header("Content-Disposition", 'attachment; filename="student_portal_submissions.xlsx"')
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return
            except Exception as e:
                self.send_error(500, f"Error reading XLSX submissions: {e}")
                return

        # Excel CSV download
        if clean_path in ["/api/export-submissions", "/api/export-submissions-csv", "/api/export-submissions.csv"]:
            ensure_files_initialized()
            try:
                with FILE_LOCK:
                    with open(CSV_FILE, "rb") as f:
                        content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "text/csv; charset=utf-8")
                self.send_header("Content-Disposition", 'attachment; filename="student_portal_submissions.csv"')
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return
            except Exception as e:
                self.send_error(500, f"Error reading CSV submissions: {e}")
                return

        # Config API (Google Sync & Notification Settings)
        if clean_path == "/api/config":
            cfg = load_config()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
            self.end_headers()
            self.wfile.write(json.dumps(cfg).encode("utf-8"))
            return

        # JSON API for front-end live display
        if clean_path == "/api/submissions":
            ensure_files_initialized()
            rows = []
            try:
                with FILE_LOCK:
                    with open(CSV_FILE, "r", encoding="utf-8-sig") as f:
                        reader = csv.DictReader(f)
                        for r in reader:
                            rows.append(r)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
                self.send_header("Pragma", "no-cache")
                self.end_headers()
                self.wfile.write(json.dumps(rows).encode("utf-8"))
                return
            except Exception as e:
                self.send_error(500, f"Error fetching submissions JSON: {e}")
                return

        super().do_GET()

    def do_POST(self):
        clean_path = self.path.split("?")[0]

        # Save Config (Google Sync URL / Notification Preferences)
        if clean_path == "/api/config":
            data = self._read_json_body()
            if data is None:
                return
            try:
                updated = save_config(data)
                self._send_json(200, {"status": "success", "config": updated})
            except Exception as e:
                self._send_json(500, {"status": "error", "message": str(e)})
            return

        # Trigger Test Notification
        if clean_path == "/api/test-notification":
            data = self._read_json_body()
            if data is None:
                return
            try:
                test_name = data.get("name", "Test Lead (Aarav Banerjee)")
                test_prog = data.get("program", "B.Tech Computer Science & Engineering")
                test_lead = {
                    "type": "Live Notification Test",
                    "refId": f"TIU-TEST-{datetime.now().strftime('%H%M%S')}",
                    "name": test_name,
                    "email": "student.test@technoindiaeducation.com",
                    "phone": "+91 98300 00000",
                    "program": test_prog,
                    "city": "Kolkata, WB",
                    "message": "Real-time webhook & desktop push notification test from Admin Dashboard."
                }
                send_desktop_notification("🔔 TIU Notification Test", f"Real-time alerts active for {test_name}")
                forward_to_google_webhook(test_lead)
                self._send_json(200, {"status": "success", "message": "Notification dispatched", "testLead": test_lead})
            except Exception as e:
                self._send_json(500, {"status": "error", "message": str(e)})
            return

        if clean_path.startswith("/api/submit"):
            cfg = load_config()
            if not cfg.get("accepting_submissions", True):
                self._send_json(403, {
                    "status": "closed",
                    "message": cfg.get("closed_message", "Admissions and inquiries are currently closed for new submissions.")
                })
                return

            data = self._read_json_body()
            if data is None:
                return
            try:
                saved_row = append_submission_to_sheets(data)
                response_data = {
                    "status": "success",
                    "message": "Student details automatically stored in Excel sheet",
                    "refId": data.get("refId", ""),
                    "excelFile": "student_portal_submissions.xlsx",
                    "csvFile": "student_portal_submissions.csv",
                    "savedRow": saved_row
                }
                self._send_json(200, response_data)
                print(f"[EXCEL RECORDED] {data.get('type')}: {data.get('name')} ({data.get('phone')}) -> XLSX & CSV")
            except Exception as e:
                self._send_json(500, {"status": "error", "message": str(e)})
            return

        self.send_error(404, "Endpoint Not Found")

if __name__ == "__main__":
    ensure_files_initialized()
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    server_address = ("", port)
    httpd = HTTPServer(server_address, PortalHTTPRequestHandler)
    print(f"Techno India University Portal Server running at http://localhost:{port}/")
    print(f"Excel files saved in: \n  • {XLSX_FILE}\n  • {CSV_FILE}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        httpd.server_close()
