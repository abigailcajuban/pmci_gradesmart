const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

(async () => {
  try {
    const pdfPath = path.join(__dirname, '..', "PMCI_Student's Masterlist_SY 2025-2026 - Masterlist.pdf");
    if (!fs.existsSync(pdfPath)) {
      console.error('PDF not found at', pdfPath);
      process.exit(2);
    }
    const buf = fs.readFileSync(pdfPath);
    const data = await pdf(buf);
    const text = data.text || '';
    const lines = text.split(/\r?\n/).map(l => l.trim());
    console.log('--- PDF raw text preview (first 200 lines) ---');
    lines.slice(0, 200).forEach((l, i) => console.log(String(i+1).padStart(3, ' ')+':', l));
  } catch (err) {
    console.error('Error extracting text:', err);
    process.exit(1);
  }
})();
