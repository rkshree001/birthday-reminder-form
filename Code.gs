// ============================================================
// GOOGLE APPS SCRIPT — Birthday Reminder & Smart Calendar
// ============================================================
// SETUP INSTRUCTIONS:
//   1. Open Google Sheets and note the Spreadsheet ID from
//      the URL: /spreadsheets/d/<SPREADSHEET_ID>/edit
//   2. Open Apps Script: Extensions → Apps Script
//   3. Paste this entire file, replacing SPREADSHEET_ID below.
//   4. Click Deploy → New Deployment → Web App
//      - Execute as: Me
//      - Who has access: Anyone (no sign-in required)
//   5. Authorise when prompted.
//   6. Copy the /exec URL and paste into index.html's
//      APPS_SCRIPT_URL constant.
// ============================================================

// ── REPLACE THIS WITH YOUR GOOGLE SHEETS ID ──
const SPREADSHEET_ID = '1ptDMjMQqSuuqV8pMHKUq0fLxzr2iClPLH94UzHlxN3M';

// ── Sheet name inside the workbook ──
const SHEET_NAME = 'Sheet1';

// ── Column headers (row 1). Order matters — matches writeRow(). ──
const HEADERS = [
  'Timestamp',
  'Row Type',          // "VCI_MEMBER" | "FAMILY_MEMBER"
  'VCI Member Name',   // Shared across all rows for this submission
  'VCI Mobile',
  'VCI Email',
  'VCI Date of Birth',
  'VCI Gender',
  'Marital Status',
  // Spouse
  'Spouse Name',
  'Spouse Date of Birth',
  'Spouse Gender',
  'Spouse Mobile',
  'Anniversary Date',
  // Business
  'Business Name',
  'Employee Count',
  // Family Member (only populated on FAMILY_MEMBER rows)
  'Family Member Name',
  'Family Member Date of Birth',
  'Family Member Gender',
  'Family Member Mobile'
];

// ============================================================
// CORS PRE-FLIGHT — GET request returns empty response with
// proper headers so browsers don't block the POST.
// ============================================================
function doGet(e) {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT);
}

// ============================================================
// MAIN ENTRY — handles the POST from the form.
// ============================================================
function doPost(e) {
  try {
    // ── Parse incoming JSON ──
    var payload = JSON.parse(e.postData.contents);

    var timestamp     = payload.timestamp || new Date().toISOString();
    var vci           = payload.vci       || {};
    var spouse        = payload.spouse    || {};
    var business      = payload.business  || {};
    var familyMembers = payload.familyMembers || [];

    // ── Open sheet (create if missing) ──
    var ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = getOrCreateSheet(ss, SHEET_NAME);

    // ── Ensure header row exists ──
    ensureHeaders(sheet);

    // ── Build the shared VCI + Spouse + Business columns ──
    var sharedBase = [
      timestamp,
      '',                          // Row Type — filled per row below
      vci.vciMemberName   || '',
      vci.vciMobile       || '',
      vci.vciEmail        || '',
      vci.vciDob          || '',
      vci.vciGender       || '',
      vci.maritalStatus   || '',
      // Spouse fields
      spouse.spouseName   || '',
      spouse.spouseDob    || '',
      spouse.spouseGender || '',
      spouse.spouseMobile || '',
      spouse.anniversary  || '',
      // Business fields
      business.businessName   || '',
      business.employeeCount  || ''
    ];

    // ── Row 1: The VCI Member's own row ──
    var vciRow = sharedBase.slice(); // shallow copy
    vciRow[1] = 'VCI_MEMBER';       // Row Type
    // Family columns empty for this row
    vciRow.push('', '', '', '');
    writeRow(sheet, vciRow);

    // ── Rows 2…N: One row per family member ──
    familyMembers.forEach(function (fm) {
      var fmRow = sharedBase.slice();
      fmRow[1] = 'FAMILY_MEMBER';   // Row Type
      fmRow.push(
        fm.name   || '',
        fm.dob    || '',
        fm.gender || '',
        fm.mobile || ''
      );
      writeRow(sheet, fmRow);
    });

    // ── Success response ──
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: 'Data saved.' }))
      .setMimeType(ContentService.MimeType.APPLICATION_JSON);

  } catch (err) {
    // ── Error response ──
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.APPLICATION_JSON);
  }
}

// ============================================================
// HELPER: Append a single row to the sheet
// ============================================================
function writeRow(sheet, rowArray) {
  var lastRow = sheet.getLastRow();
  var range   = sheet.getRange(lastRow + 1, 1, 1, rowArray.length);
  range.setValues([rowArray]);
}

// ============================================================
// HELPER: Get existing sheet or create one with the given name
// ============================================================
function getOrCreateSheet(spreadsheet, name) {
  var sheet = spreadsheet.getSheetByName(name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
  }
  return sheet;
}

// ============================================================
// HELPER: Write headers into row 1 if the sheet is empty
// ============================================================
function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    var range = sheet.getRange(1, 1, 1, HEADERS.length);
    range.setValues([HEADERS]);

    // Style header row
    range.setFontWeight('bold');
    range.setBackground('#1e293b');
    range.setFontColor('#f1f5f9');
    range.setFontSize(11);

    // Auto-resize columns
    sheet.autoResizeColumns(1, HEADERS.length);
  }
}
