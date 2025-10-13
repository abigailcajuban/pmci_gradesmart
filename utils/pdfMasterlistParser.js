const pdf = require('pdf-parse');

/**
 * Parse a masterlist-like PDF where student rows contain a year-code student number (e.g. 2025-0077)
 * followed by a name. Returns an array of { studentNumber, rawName, lastName, firstName, middleName }
 */
async function parseMasterlistBuffer(buffer) {
  const data = await pdf(buffer);
  const text = data.text || '';
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const students = [];
  const studentNumberRegex = /(20\d{2}-\d{3,4})/; // matches 2025-0077 etc.
  // Track current grade and section context found in heading lines
  let currentGradeLabel = null;
  let currentSection = null;

  const headingTeacherRegex = /-(.+)/; // to find text after '-' in headings

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect heading lines: start with Preschool/Nursery/Kinder or Grade
    const low = line.toLowerCase();
    if (low.startsWith('preschool') || low.startsWith('nursery') || low.startsWith('kinder') || low.startsWith('grade')) {
      // Extract grade label (e.g., 'Grade 1' or 'Nursery')
      let gradeLabel = null;
      const hyphenIndex = line.indexOf('-');
      if (hyphenIndex !== -1) {
        gradeLabel = line.slice(0, hyphenIndex).trim();
        const after = line.slice(hyphenIndex + 1).trim();
        // Try to find section as part before known teacher honorifics (Mr, Mrs, Ms, Dr, Teacher)
        const teacherMatch = after.match(/\b(Mr|Mrs|Ms|Dr|Teacher)\b/i);
        if (teacherMatch) {
          const idx = after.search(/\b(Mr|Mrs|Ms|Dr|Teacher)\b/i);
          currentSection = after.slice(0, idx).trim();
        } else {
          // fallback: take the first 1-3 words as section
          currentSection = after.split(/\s+/).slice(0, 3).join(' ').trim();
        }
      } else {
        gradeLabel = line.trim();
        currentSection = null;
      }
      currentGradeLabel = gradeLabel;
      continue;
    }

    const m = line.match(studentNumberRegex);
    if (m) {
      const studentNumber = m[1];
      const idx = line.indexOf(studentNumber);
      let rawName = line.slice(idx + studentNumber.length).trim();
      rawName = rawName.replace(/^[:,\-\s]+/, '');

      // Parse name heuristics
      let lastName = null, firstName = null, middleName = null;
      if (rawName.includes(',')) {
        const parts = rawName.split(',');
        lastName = parts[0].trim();
        const rest = parts[1].trim().split(/\s+/);
        firstName = rest.shift() || null;
        middleName = rest.join(' ') || null;
      } else {
        const parts = rawName.split(/\s+/);
        if (parts.length === 1) {
          firstName = parts[0];
        } else if (parts.length === 2) {
          lastName = parts[0];
          firstName = parts[1];
        } else {
          lastName = parts[0];
          firstName = parts[1];
          middleName = parts.slice(2).join(' ');
        }
      }

      // Map education level by grade number/label
      let educationLevel = null;
      let gradeLevel = currentGradeLabel || null;
      if (currentGradeLabel) {
        const g = currentGradeLabel.match(/grade\s*(\d+)/i);
        if (g) {
          const gn = parseInt(g[1], 10);
          if (gn >= 1 && gn <= 6) educationLevel = 'Elementary';
          else if (gn >= 7 && gn <= 10) educationLevel = 'Junior High School';
          else if (gn >= 11 && gn <= 12) educationLevel = 'Senior High School';
        } else if (/nursery|preschool|kinder/i.test(currentGradeLabel)) {
          educationLevel = 'Preschool';
        }
      }

      students.push({ studentNumber, rawName, lastName, firstName, middleName, gradeLevel, section: currentSection, educationLevel });
    }
  }

  return students;
}

module.exports = { parseMasterlistBuffer };
