const db = require('../config/db');

// View student profile
exports.getProfile = (req, res) => {
  const id = req.user.id;
  const sql = `
    SELECT u.name, u.email, s.student_number, s.grade_level, s.section
    FROM users u
    JOIN student_info s ON u.id = s.user_id
    WHERE u.id = ?
  `;
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result[0]);
  });
};

// View grades
exports.getGrades = (req, res) => {
  const studentId = req.user.id;
  const sql = `
    SELECT subject, grade, quarter, school_year
    FROM grades
    WHERE student_id = ?
    ORDER BY school_year DESC, quarter ASC
  `;
  db.query(sql, [studentId], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result);
  });
};

// Request document
exports.requestDocument = (req, res) => {
  const studentId = req.user.id;
  const { document_type } = req.body;
  const sql = `
    INSERT INTO document_requests (student_id, document_type)
    VALUES (?, ?)
  `;
  db.query(sql, [studentId, document_type], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Document requested successfully' });
  });
};
