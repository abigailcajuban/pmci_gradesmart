const fs = require('fs');
const path = require('path');
const { parseMasterlistBuffer } = require('../utils/pdfMasterlistParser');

(async () => {
  try {
    const pdfPath = path.join(__dirname, '..', "PMCI_Student's Masterlist_SY 2025-2026 - Masterlist.pdf");
    if (!fs.existsSync(pdfPath)) {
      console.error('Sample PDF not found at', pdfPath);
      process.exit(2);
    }

    const buf = fs.readFileSync(pdfPath);
    const students = await parseMasterlistBuffer(buf);
    console.log('Parsed students count:', students.length);
    console.log('Preview (first 20):', JSON.stringify(students.slice(0, 20), null, 2));
  } catch (err) {
    console.error('Error parsing masterlist PDF:', err);
    process.exit(1);
  }
})();
