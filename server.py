#!/usr/bin/env python3
"""
Custom Development & Portal API Server for Techno India University Website
Serves static assets and automatically records student portal submissions into an Excel CSV file.
"""

import sys
import os
import json
import csv
from datetime import datetime
from http.server import HTTPServer, SimpleHTTPRequestHandler

PORT = 8000
CSV_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "student_portal_submissions.csv")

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

def ensure_csv_initialized():
    if not os.path.exists(CSV_FILE):
        with open(CSV_FILE, "w", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f)
            writer.writerow(CSV_HEADERS)

def append_submission_to_csv(entry):
    ensure_csv_initialized()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    row = [
        timestamp,
        entry.get("type", "Admission Inquiry"),
        entry.get("refId", ""),
        entry.get("name", ""),
        entry.get("email", ""),
        entry.get("phone", ""),
        entry.get("program", ""),
        entry.get("city", ""),
        entry.get("message", "")
    ]
    with open(CSV_FILE, "a", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(row)
    return row

class PortalHTTPRequestHandler(SimpleHTTPRequestHandler):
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
        if clean_path == "/api/export-submissions":
            ensure_csv_initialized()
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
        if clean_path == "/api/export-submissions":
            ensure_csv_initialized()
            try:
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
                self.send_error(500, f"Error reading submissions: {e}")
                return
        
        super().do_GET()

    def do_POST(self):
        if self.path in ["/api/submit-portal", "/api/submit-admission", "/api/submit-contact", "/api/submit-callback"]:
            content_length = int(self.headers.get("Content-Length", 0))
            post_body = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_body.decode("utf-8")) if post_body else {}
                saved_row = append_submission_to_csv(data)
                
                response_data = {
                    "status": "success",
                    "message": "Submission successfully recorded into Excel spreadsheet",
                    "refId": data.get("refId", ""),
                    "file": "student_portal_submissions.csv",
                    "savedRow": saved_row
                }
                
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps(response_data).encode("utf-8"))
                print(f"[PORTAL SUBMISSION SAVED] {data.get('type')}: {data.get('name')} ({data.get('phone')}) -> {CSV_FILE}")
            except Exception as e:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"status": "error", "message": str(e)}).encode("utf-8"))
            return

        self.send_error(404, "Endpoint Not Found")

if __name__ == "__main__":
    ensure_csv_initialized()
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    server_address = ("", port)
    httpd = HTTPServer(server_address, PortalHTTPRequestHandler)
    print(f"Techno India University Portal Server running at http://localhost:{port}/")
    print(f"Student entries are saved in: {CSV_FILE}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        httpd.server_close()
