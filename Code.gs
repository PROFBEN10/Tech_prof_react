function doPost(e) {
  // 1. Lock to prevent concurrent access issues
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    // 2. Parse Incoming Data
    // We expect JSON data from the React frontend
    var requestData = JSON.parse(e.postData.contents);
    
    var name = requestData.name;
    var email = requestData.email;
    var whatsapp = requestData.whatsapp;
    var education = requestData.education;
    var interest = requestData.interest;
    var timestamp = new Date(); // Use server time for consistency

    // 3. Connect to Sheet
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0]; // Use the first sheet

    // 4. Append Data to Sheet
    // Columns: Timestamp, Name, Email, WhatsApp, Education, Interest
    sheet.appendRow([timestamp, name, email, whatsapp, education, interest]);

    // 5. Send Email Alert
    var emailSubject = "New Tech Prof Registration: " + name;
    var emailBody = "A new student has registered!\n\n" +
                    "Name: " + name + "\n" +
                    "Email: " + email + "\n" +
                    "WhatsApp: " + whatsapp + "\n" +
                    "Education: " + education + "\n" +
                    "Interest: " + interest + "\n\n" +
                    "Check the Google Sheet for more details.";
    
    MailApp.sendEmail({
      to: "bernardakinfela@gmail.com",
      subject: emailSubject,
      body: emailBody
    });

    // 6. Return Success Response (CORS Friendly)
    return ContentService.createTextOutput(JSON.stringify({ 
      "status": "success", 
      "message": "Data saved and email sent successfully" 
    }))
    .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // Handle Errors
    return ContentService.createTextOutput(JSON.stringify({ 
      "status": "error", 
      "message": error.toString() 
    }))
    .setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

// 7. Handle GET Requests (For Admin Dashboard)
function doGet(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var action = e.parameter.action;

    if (action === "getUsers") {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheets()[0];
      var data = sheet.getDataRange().getValues(); 
      return ContentService.createTextOutput(JSON.stringify({
        "status": "success",
        "data": data
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === "clearData") {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheets()[0];
      var backupSheet = ss.getSheetByName("Backup");
      
      // 1. Create Backup Sheet if missing
      if (!backupSheet) {
        backupSheet = ss.insertSheet("Backup");
        backupSheet.hideSheet(); // Hide it to keep UI clean
      }
      
      // 2. Clear old backup
      backupSheet.clear();
      
      // 3. Copy current data to backup
      var range = sheet.getDataRange();
      range.copyTo(backupSheet.getRange(1, 1));
      
      // 4. Clear Main Sheet (Preserve Headers)
      var lastRow = sheet.getLastRow();
      if (lastRow > 1) {
         sheet.deleteRows(2, lastRow - 1);
      }
      
      return ContentService.createTextOutput(JSON.stringify({
        "status": "success",
        "message": "Data cleared & backed up successfully."
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === "restoreData") {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheets()[0];
      var backupSheet = ss.getSheetByName("Backup");

      if (!backupSheet) {
        return ContentService.createTextOutput(JSON.stringify({
          "status": "error",
          "message": "No backup found."
        })).setMimeType(ContentService.MimeType.JSON);
      }

      // 1. Clear Main Sheet
      sheet.clear();
      
      // 2. Copy Backup to Main
      var range = backupSheet.getDataRange();
      range.copyTo(sheet.getRange(1, 1));
      
      return ContentService.createTextOutput(JSON.stringify({
        "status": "success",
        "message": "Data restored from backup."
      })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({
      "status": "error",
      "message": "Invalid action"
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      "status": "error",
      "message": error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } finally {
    lock.releaseLock();
  }
}

function doOptions(e) {
    var response = ContentService.createTextOutput("");
    response.setMimeType(ContentService.MimeType.TEXT);
    return response;
}
