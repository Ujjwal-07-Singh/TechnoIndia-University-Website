/**
 * Techno India University - Google Sheets Live Webhook
 * Configured for: ujjwal316198@gmail.com
 *
 * This Google Apps Script automatically:
 * 1. Creates / Opens "TIU_Student_Admission_Leads" Google Sheet.
 * 2. Appends every new submission from Netlify or localhost in real time.
 * 3. Sends an instant notification email to ujjwal316198@gmail.com.
 */

const SHEET_NAME = "Admissions";
const NOTIFICATION_EMAIL = "ujjwal316198@gmail.com";

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    // 1. Get or create the Google Spreadsheet
    var doc = SpreadsheetApp.getActiveSpreadsheet();
    if (!doc) {
      var files = DriveApp.getFilesByName("TIU_Student_Admission_Leads");
      if (files.hasNext()) {
        doc = SpreadsheetApp.open(files.next());
      } else {
        doc = SpreadsheetApp.create("TIU_Student_Admission_Leads");
        var initialSheet = doc.getActiveSheet();
        initialSheet.setName(SHEET_NAME);
        initialSheet.appendRow([
          "Timestamp",
          "Submission Type",
          "Reference ID",
          "Full Name",
          "Email Address",
          "Phone Number",
          "Program of Interest",
          "City / State",
          "Scholarship / Message"
        ]);
        initialSheet.getRange(1, 1, 1, 9)
          .setBackground("#0A2540")
          .setFontColor("#FFFFFF")
          .setFontWeight("bold")
          .setHorizontalAlignment("center");
        initialSheet.setFrozenRows(1);
      }
    }
    
    var sheet = doc.getSheetByName(SHEET_NAME) || doc.getActiveSheet();
    
    // 2. Parse data from either JSON or URL-encoded form (Netlify / standard POST)
    var data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else if (e.parameter) {
      data = e.parameter;
    }
    
    var timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    var type = data.type || "Admission Inquiry";
    var refId = data.refId || ("TIU-" + Math.floor(100000 + Math.random() * 900000));
    var name = data.name || data["inquiry-name"] || data["contact-name"] || "Applicant";
    var email = data.email || data["inquiry-email"] || data["contact-email"] || "";
    var phone = data.phone || data["inquiry-phone"] || "";
    var program = data.program || data["inquiry-course"] || "";
    var city = data.city || data["inquiry-city"] || "";
    var message = data.message || data["contact-message"] || data["inquiry-scholarship"] || "";
    
    function sanitizeCell(v) {
      var s = String(v == null ? "" : v);
      if (s && (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^\+\d[\d\s-]*$/.test(s)))) {
        return "'" + s;
      }
      return s;
    }

    // 3. Append row into Google Sheet
    sheet.appendRow([
      timestamp,
      sanitizeCell(type),
      sanitizeCell(refId),
      sanitizeCell(name),
      sanitizeCell(email),
      sanitizeCell(phone),
      sanitizeCell(program),
      sanitizeCell(city),
      sanitizeCell(message)
    ]);
    
    function escHtml(v) {
      return String(v == null ? "" : v)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    // 4. Send email alert to ujjwal316198@gmail.com
    try {
      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        subject: "🎓 [TIU Live Lead] " + name + " — " + (program || type),
        htmlBody: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
            <h2 style="color: #0A2540; margin-top: 0;">Techno India University</h2>
            <p style="font-size: 14px; color: #475569;">A new student inquiry has arrived and been logged in your Google Sheet in real time.</p>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr><td style="padding: 6px 0; font-weight: bold; width: 140px;">Reference ID:</td><td style="color: #2563eb; font-weight: bold;">${escHtml(refId)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Full Name:</td><td>${escHtml(name)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Phone:</td><td><a href="tel:${escHtml(phone)}">${escHtml(phone)}</a></td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Email:</td><td><a href="mailto:${escHtml(email)}">${escHtml(email)}</a></td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Program:</td><td>${escHtml(program)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">City / State:</td><td>${escHtml(city)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Inquiry Note:</td><td>${escHtml(message)}</td></tr>
            </table>
            <p style="font-size: 11px; color: #94a3b8; margin-top: 20px;">Logged at ${timestamp} • Directly saved to your Google Sheet.</p>
          </div>
        `
      });
    } catch (mailErr) {
      console.warn("Mail dispatch notice:", mailErr);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Recorded to Google Sheet",
      refId: refId
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Techno India University Google Sheets Webhook is Live! Use POST to log admissions.")
    .setMimeType(ContentService.MimeType.TEXT);
}
