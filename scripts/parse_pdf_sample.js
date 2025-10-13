const fs = require('fs');
const path = require('path');
const { parsePdfBuffer } = require('../utils/pdfImporter');

(async () => {
  try {
    const pdfPath = path.join(__dirname, '..', "PMCI_Student's Masterlist_SY 2025-2026 - Masterlist.pdf");
    if (!fs.existsSync(pdfPath)) {
      console.error('Sample PDF not found at', pdfPath);
      process.exit(2);
    }

    const buf = fs.readFileSync(pdfPath);
    const parsed = await parsePdfBuffer(buf);
    console.log('Parsed PDF output:\n', JSON.stringify(parsed, null, 2));
  } catch (err) {
    console.error('Error parsing sample PDF:', err);
    process.exit(1);
  }
})();
