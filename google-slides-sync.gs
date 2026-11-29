/**
 * Techno India University - Google Sheets & Google Slides Real-Time Webhook
 * Configured for: ujjwal316198@gmail.com
 * 
 * This Google Apps Script automatically:
 * 1. Appends every admission inquiry from the website to your Google Sheet in real time.
 * 2. Appends a candidate presentation slide card to your Google Slides deck.
 * 3. Sends an INSTANT email & push notification to ujjwal316198@gmail.com with student details.
 *
 * HOW TO ACTIVATE IN 1 MINUTE:
 * 1. Go to https://script.google.com/ or open Google Sheets / Google Slides -> Extensions -> Apps Script.
 * 2. Paste this complete script into Code.gs (replacing default code).
 * 3. Click "Deploy" -> "New deployment".
 * 4. Select type: "Web app".
 * 5. Set "Execute as": "Me (ujjwal316198@gmail.com)".
 * 6. Set "Who has access": "Anyone".
 * 7. Click "Deploy", authorize permissions, and copy the Web App URL.
 * 8. Open http://localhost:8000/submissions-admin.html and paste your Web App URL into the Google Sync box!
 */

// Your recipient email for instant lead notifications
const NOTIFICATION_EMAIL = "ujjwal316198@gmail.com";

// (Optional) ID of your specific Google Slides presentation if you already have one.
// Leave blank to automatically create/use "TIU Admission Candidate Leads Deck" in your Google Drive.
const GOOGLE_SLIDES_ID = "";

function doPost(e) {
  try {
    const postData = e.postData ? e.postData.contents : "";
    const data = postData ? JSON.parse(postData) : {};
    
    const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    const refId = data.refId || ("TIU-" + Math.floor(100000 + Math.random() * 900000));
    const name = data.name || "Prospective Student";
    const phone = data.phone || "Not Provided";
    const email = data.email || "Not Provided";
    const program = data.program || "Not Specified";
    const city = data.city || "Not Specified";
    const type = data.type || "Admission Inquiry";
    const message = data.message || "General inquiry regarding admissions.";

    // 1. Record into Google Sheet
    try {
      let ss = SpreadsheetApp.getActiveSpreadsheet();
      if (!ss) {
        const files = DriveApp.getFilesByName("Techno India University - Live Admission Leads");
        if (files.hasNext()) {
          ss = SpreadsheetApp.open(files.next());
        } else {
          ss = SpreadsheetApp.create("Techno India University - Live Admission Leads");
          const sheet = ss.getActiveSheet();
          sheet.appendRow(["Timestamp", "Submission Type", "Reference ID", "Full Name", "Email Address", "Phone Number", "Program of Interest", "City / State", "Subject / Message"]);
          sheet.getRange("A1:I1").setBackground("#0A2540").setFontColor("#FFFFFF").setFontWeight("bold");
        }
      }
      const sheet = ss.getActiveSheet();
      sheet.appendRow([timestamp, type, refId, name, email, phone, program, city, message]);
    } catch (sheetErr) {
      console.warn("Sheet recording note:", sheetErr);
    }

    // 2. Record into Google Slides (Presentation Deck)
    try {
      let presentation;
      if (GOOGLE_SLIDES_ID) {
        presentation = SlidesApp.openById(GOOGLE_SLIDES_ID);
      } else {
        const slideFiles = DriveApp.getFilesByName("TIU Admission Candidate Leads Deck");
        if (slideFiles.hasNext()) {
          presentation = SlidesApp.open(slideFiles.next());
        } else {
          presentation = SlidesApp.create("TIU Admission Candidate Leads Deck");
          const firstSlide = presentation.getSlides()[0];
          firstSlide.insertTextBox("Techno India University\nReal-Time Admission Leads Deck", 50, 100, 600, 150);
        }
      }
      
      // Append a new slide for this candidate
      const slide = presentation.appendSlide(SlidesApp.PredefinedLayout.BLANK);
      slide.getBackground().setSolidFill("#0B132B");
      
      // Card Container
      const card = slide.insertShape(SlidesApp.ShapeType.ROUNDED_RECTANGLE, 40, 40, 640, 320);
      card.getFill().setSolidFill("#1C2541");
      card.getBorder().getFill().setSolidFill("#48CAE4");
      card.getBorder().setWeight(2);
      
      // Header Text
      const titleBox = slide.insertTextBox("🎓 NEW ADMISSION INQUIRY | Ref: " + refId, 60, 55, 600, 40);
      titleBox.getText().getTextStyle().setForegroundColor("#48CAE4").setFontSize(16).setBold(true);
      
      // Candidate Details
      const bodyText = "• Full Name: " + name + "\n" +
                       "• Program: " + program + "\n" +
                       "• Phone Number: " + phone + "\n" +
                       "• Email Address: " + email + "\n" +
                       "• City / State: " + city + "\n" +
                       "• Inquiry Note: " + message + "\n" +
                       "• Received: " + timestamp;
      const contentBox = slide.insertTextBox(bodyText, 60, 100, 600, 240);
      contentBox.getText().getTextStyle().setForegroundColor("#FFFFFF").setFontSize(13);
    } catch (slidesErr) {
      console.warn("Slides recording note:", slidesErr);
    }

    // 3. Send Instant Email & Mobile Push Notification to ujjwal316198@gmail.com
    try {
      const emailSubject = "🚨 [TIU Website Lead] " + name + " — " + program;
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <div style="background-color: #0A2540; color: #ffffff; padding: 20px; text-align: center;">
            <h2 style="margin: 0; font-size: 20px;">Techno India University</h2>
            <p style="margin: 5px 0 0; font-size: 13px; color: #94a3b8;">New Live Website Lead Notification</p>
          </div>
          <div style="padding: 24px; background-color: #ffffff;">
            <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px 16px; margin-bottom: 20px; border-radius: 4px;">
              <span style="font-size: 11px; text-transform: uppercase; font-weight: bold; color: #1e40af;">Reference ID</span>
              <div style="font-size: 18px; font-weight: bold; color: #1e293b;">${refId}</div>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; color: #64748b; width: 120px;"><strong>Candidate:</strong></td><td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${name}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Phone:</strong></td><td style="padding: 8px 0; color: #0f172a;"><a href="tel:${phone}" style="color: #0284c7; text-decoration: none; font-weight: bold;">${phone}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Email:</strong></td><td style="padding: 8px 0; color: #0f172a;"><a href="mailto:${email}" style="color: #0284c7; text-decoration: none;">${email}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Program:</strong></td><td style="padding: 8px 0; color: #0f172a;">${program}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>City / State:</strong></td><td style="padding: 8px 0; color: #0f172a;">${city}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b;"><strong>Message:</strong></td><td style="padding: 8px 0; color: #334155; background: #f8fafc; padding: 8px; border-radius: 6px;">${message}</td></tr>
            </table>
          </div>
          <div style="background-color: #f8fafc; padding: 14px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
            Logged at ${timestamp} • Automatically synced to your Google Account & local Excel ledger.
          </div>
        </div>
      `;
      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        subject: emailSubject,
        htmlBody: htmlBody
      });
    } catch (mailErr) {
      console.warn("Email notification note:", mailErr);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Lead recorded and notification dispatched to " + NOTIFICATION_EMAIL,
      refId: refId
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Techno India University Google Sync Webhook is Active! Use POST to submit inquiries.")
    .setMimeType(ContentService.MimeType.TEXT);
}
