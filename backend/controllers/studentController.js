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

// Update student profile
exports.updateProfile = (req, res) => {
  const id = req.user.id;
  const { name, email, student_number, grade_level, section } = req.body;

  // Start a transaction to update both tables
  db.beginTransaction((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to start transaction' });
    }

    // Update users table
    const updateUserSql = `
      UPDATE users 
      SET name = ?, email = ?
      WHERE id = ?
    `;

    db.query(updateUserSql, [name, email, id], (err) => {
      if (err) {
        return db.rollback(() => {
          res.status(500).json({ error: 'Failed to update user information' });
        });
      }

      // Update student_info table
      const updateStudentSql = `
        UPDATE student_info 
        SET student_number = ?, grade_level = ?, section = ?
        WHERE user_id = ?
      `;

      db.query(updateStudentSql, [student_number, grade_level, section, id], (err) => {
        if (err) {
          return db.rollback(() => {
            res.status(500).json({ error: 'Failed to update student information' });
          });
        }

        // Commit the transaction
        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              res.status(500).json({ error: 'Failed to commit transaction' });
            });
          }
          res.json({ message: 'Profile updated successfully' });
        });
      });
    });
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
