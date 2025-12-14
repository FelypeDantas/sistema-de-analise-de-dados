const XLSX = require('xlsx');

function parseFile(path) {
  const workbook = XLSX.readFile(path);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  return json;
}

module.exports = parseFile;
