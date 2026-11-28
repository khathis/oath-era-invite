/**
 * Oath: New Foundations — Era Invitation Ledger (Google Apps Script)
 *
 * Attach this script to a Google Sheet via Extensions -> Apps Script,
 * then Deploy -> New deployment -> Web app (Execute as: Me, Access: Anyone).
 *
 * - No manual approval required: valid Era RSVPs appear on the live roster immediately.
 * - Upserts by Name & Lineage Title (case-insensitive) so friends can update their RSVP.
 * - "Pass on This Era" and "Not Interested in Playing Oath" are recorded in the Sheet
 *   but excluded from the public Current Era Roster.
 */

const SHEET_NAME = "Responses";
const TOTAL_SEATS = 6;

const ALLOWED_ERA_CHOICES = [
  "All-In for the Era",
  "Curious — Try First",
  "Wandering Exile (Drop-In)",
  "Pass on This Era"
];

const ALLOWED_TTS_CHOICES = [
  "Yes! Count me in for the TTS Preview",
  "Live Games Only (Skip TTS)",
  "Undecided — I'll Decide Later",
  "Not Interested in Playing Oath"
];

const ALLOWED_SUITS = [
  "Order",
  "Arcane",
  "Discord",
  "Hearth",
  "Beast",
  "Nomad"
];

const HEADERS = [
  "Timestamp",
  "Name & Lineage Title",
  "Normalized Key",
  "Era Commitment",
  "TTS Preview (Xmas-NYE)",
  "Calling Suit",
  "Best Days / Notes"
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function buildRosterPayload_(sheet) {
  const lastRow = sheet.getLastRow();
  const roster = [];
  let passCount = 0;
  let ttsInterestedCount = 0;

  if (lastRow > 1) {
    const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    for (let i = 0; i < values.length; i++) {
      const row = values[i];
      const name = String(row[1] || "").trim();
      const eraChoice = String(row[3] || "").trim();
      const ttsChoice = String(row[4] || "").trim();
      const suit = String(row[5] || "Arcane").trim();
      if (!name) continue;

      if (ttsChoice === "Yes! Count me in for the TTS Preview") {
        ttsInterestedCount++;
      }

      if (eraChoice === "Pass on This Era" || ttsChoice === "Not Interested in Playing Oath") {
        passCount++;
        continue;
      }

      roster.push({
        name: name,
        eraChoice: eraChoice,
        ttsChoice: ttsChoice,
        suit: ALLOWED_SUITS.indexOf(suit) !== -1 ? suit : "Arcane",
        updatedAt: row[0] ? new Date(row[0]).toISOString() : ""
      });
    }
  }

  return {
    ok: true,
    totalSeats: TOTAL_SEATS,
    seatsSworn: roster.length,
    ttsInterestedCount: ttsInterestedCount,
    passCount: passCount,
    roster: roster
  };
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet_();
    return jsonResponse_(buildRosterPayload_(sheet));
  } catch (err) {
    return jsonResponse_({ ok: false, error: "Unable to read roster." });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    // Honeypot check: silently accept bots without writing to the Sheet
    if (data.website && String(data.website).trim() !== "") {
      return jsonResponse_({ ok: true, action: "ignored" });
    }

    const name = String(data.name || "").trim().slice(0, 80);
    const eraChoice = String(data.eraChoice || "").trim();
    const ttsChoice = String(data.ttsChoice || "").trim();
    const suit = String(data.suit || "Arcane").trim();
    const availability = String(data.availability || "").trim().slice(0, 200);

    if (name.length < 2) {
      return jsonResponse_({ ok: false, error: "Please enter your Name & Lineage Title (at least 2 characters)." });
    }
    if (ALLOWED_ERA_CHOICES.indexOf(eraChoice) === -1) {
      return jsonResponse_({ ok: false, error: "Invalid Era commitment choice." });
    }
    if (ALLOWED_TTS_CHOICES.indexOf(ttsChoice) === -1) {
      return jsonResponse_({ ok: false, error: "Invalid TTS preview choice." });
    }
    if (ALLOWED_SUITS.indexOf(suit) === -1) {
      return jsonResponse_({ ok: false, error: "Invalid Suit choice." });
    }

    const sheet = getOrCreateSheet_();
    const normKey = name.toLowerCase().replace(/\s+/g, " ");
    const now = new Date();
    const rowData = [now, name, normKey, eraChoice, ttsChoice, suit, availability];

    let action = "created";
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const keys = sheet.getRange(2, 3, lastRow - 1, 1).getValues();
      for (let i = 0; i < keys.length; i++) {
        if (String(keys[i][0]).trim() === normKey) {
          sheet.getRange(i + 2, 1, 1, HEADERS.length).setValues([rowData]);
          action = "updated";
          break;
        }
      }
    }

    if (action === "created") {
      sheet.appendRow(rowData);
    }

    const payload = buildRosterPayload_(sheet);
    payload.action = action;
    return jsonResponse_(payload);
  } catch (err) {
    return jsonResponse_({ ok: false, error: "Could not save your oath. Please try again." });
  } finally {
    lock.releaseLock();
  }
}
