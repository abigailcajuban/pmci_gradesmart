const pdf = require('pdf-parse');

/**
 * Parse a PDF buffer and extract student-like fields using simple heuristics.
 * Returns an object with possible keys: firstName, middleName, lastName, suffix,
 * chineseName, gender, dateOfBirth, placeOfBirth, educationLevel, gradeLevel,
 * section, academicYear, email, remarks
 */
async function parsePdfBuffer(buffer) {
  const data = await pdf(buffer);
  const text = data.text || '';
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const getValue = (labels) => {
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i].toLowerCase();
      for (const label of labels) {
        if (ln.startsWith(label.toLowerCase())) {
          const after = lines[i].slice(label.length).trim();
          if (after) return after;
          if (i + 1 < lines.length) return lines[i + 1];
        }
      }
    }
    return null;
  };

  const parsed = {
    firstName: getValue(['First Name:', 'Firstname', 'Given Name:', 'Given name:']) || null,
    middleName: getValue(['Middle Name:', 'Middlename']) || null,
    lastName: getValue(['Last Name:', 'Lastname', 'Surname:']) || null,
    suffix: getValue(['Suffix:']) || null,
    chineseName: getValue(['Chinese Name:', 'Chinese name:']) || null,
    gender: getValue(['Gender:', 'Sex:']) || null,
    dateOfBirth: getValue(['Date of Birth:', 'Birthdate:', 'DOB:']) || null,
    placeOfBirth: getValue(['Place of Birth:', 'Birthplace:']) || null,
    educationLevel: getValue(['Education Level:', 'Level:']) || null,
    gradeLevel: getValue(['Grade Level:', 'Grade:']) || null,
    section: getValue(['Section:']) || null,
    academicYear: getValue(['Academic Year:', 'School Year:', 'SY:']) || null,
    email: getValue(['Email:', 'E-mail:']) || null,
    remarks: getValue(['Remarks:', 'Notes:']) || null
  };

  return parsed;
}

module.exports = { parsePdfBuffer };
