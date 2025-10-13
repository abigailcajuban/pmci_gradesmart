const express = require('express');
const router = express.Router();
const db = require('../../config/database');

// Get all users
router.get('/api/users', async (req, res) => {
    try {
        const query = `
            SELECT u.id, u.username, u.name, u.email, u.role, 
                   CASE 
                       WHEN s.id IS NOT NULL THEN 'student'
                       WHEN t.id IS NOT NULL THEN 'teacher'
                       WHEN a.id IS NOT NULL THEN 'admin'
                       ELSE u.role 
                   END as actual_role,
                   u.resetTokenExpires as lastLogin
            FROM users u
            LEFT JOIN students s ON u.id = s.userId
            LEFT JOIN teachers t ON u.id = t.userId
            LEFT JOIN admins a ON u.id = a.userId
            ORDER BY u.id DESC`;

        const [users] = await db.query(query);
        
        // Format users data
        const formattedUsers = users.map(user => ({
            id: user.id,
            name: user.name || user.username,
            role: user.actual_role,
            email: user.email,
            status: 'active', // You can add a status field in your database if needed
            lastLogin: user.lastLogin || null
        }));

        res.json(formattedUsers);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Delete user
router.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Start transaction
        await db.query('START TRANSACTION');

        // Delete from role-specific table first
        await db.query('DELETE FROM students WHERE userId = ?', [id]);
        await db.query('DELETE FROM teachers WHERE userId = ?', [id]);
        await db.query('DELETE FROM admins WHERE userId = ?', [id]);
        
        // Delete from users table
        await db.query('DELETE FROM users WHERE id = ?', [id]);

        // Commit transaction
        await db.query('COMMIT');

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        // Rollback on error
        await db.query('ROLLBACK');
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

module.exports = router;