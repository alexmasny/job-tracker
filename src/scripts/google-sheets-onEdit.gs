/**
 * Google Apps Script for keeping date fields canonical as DD.MM.YYYY.
 *
 * Install:
 * 1) Open Google Sheet -> Extensions -> Apps Script
 * 2) Paste this file
 * 3) Save project
 * 4) (Optional) Run configureDateColumns() once
 */

const DATE_COLUMNS_BY_SHEET = {
  Jobs: 'date_applied',
  Activities: 'date',
};

function onEdit(e) {
  if (!e || !e.range) return;

  const sheet = e.range.getSheet();
  const sheetName = sheet.getName();
  const targetHeader = DATE_COLUMNS_BY_SHEET[sheetName];
  if (!targetHeader) return;

  const row = e.range.getRow();
  if (row <= 1) return; // Ignore header row

  const headerValues = sheet
    .getRange(1, 1, 1, sheet.getLastColumn())
    .getDisplayValues()[0];
  const targetColumn = headerValues.indexOf(targetHeader) + 1;
  if (targetColumn <= 0 || e.range.getColumn() !== targetColumn) return;

  const cell = sheet.getRange(row, targetColumn);
  const rawValue = String(e.value || cell.getDisplayValue()).trim();

  if (!rawValue) {
    cell.clearNote();
    return;
  }

  const normalized = normalizeDateForSheets(rawValue);
  if (!normalized) {
    cell.setNote(
      'Invalid date. Use DD.MM.YYYY, D.M.YYYY, DD/MM/YYYY, or YYYY-MM-DD.'
    );
    return;
  }

  cell.setValue(normalized);
  cell.clearNote();
}

function normalizeDateForSheets(value) {
  const dotMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value);
  if (dotMatch) {
    return fromParts(dotMatch[1], dotMatch[2], dotMatch[3]);
  }

  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (slashMatch) {
    return fromParts(slashMatch[1], slashMatch[2], slashMatch[3]);
  }

  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (isoMatch) {
    return fromParts(isoMatch[3], isoMatch[2], isoMatch[1]);
  }

  return null;
}

function fromParts(dayRaw, monthRaw, yearRaw) {
  const day = Number(dayRaw);
  const month = Number(monthRaw);
  const year = Number(yearRaw);
  if (!isValidDate(day, month, year)) return null;
  return `${pad2(day)}.${pad2(month)}.${year}`;
}

function isValidDate(day, month, year) {
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * Optional helper:
 * Run once to force date columns to plain text so Sheets won't reformat values.
 */
function configureDateColumns() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();

  Object.keys(DATE_COLUMNS_BY_SHEET).forEach((sheetName) => {
    const sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) return;

    const targetHeader = DATE_COLUMNS_BY_SHEET[sheetName];
    const headerValues = sheet
      .getRange(1, 1, 1, sheet.getLastColumn())
      .getDisplayValues()[0];
    const targetColumn = headerValues.indexOf(targetHeader) + 1;
    if (targetColumn <= 0) return;

    sheet.getRange(2, targetColumn, sheet.getMaxRows() - 1).setNumberFormat('@');
  });
}
