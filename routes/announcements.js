const express = require('express');
const router = express.Router();
const { authenticate: auth, authorize } = require('../middlewares/auth');
const Announcement = require('../models/Announcement');

// Get all announcements
router.get('/', auth, (req, res, next) => {
    Announcement.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'content', 'authorId', 'authorType', 'target', 'publishDate', 'createdAt', 'updatedAt']
    })
    .then(announcements => {
        res.json(announcements);
    })
    .catch(error => {
        console.error('Error fetching announcements:', error);
        res.status(500).json({ error: 'Failed to fetch announcements' });
    });
});

// Create a new announcement (admin only)
router.post('/', auth, authorize(['admin']), (req, res, next) => {
    const { title, content, target } = req.body;
    
    if (!title || !content || !target) {
        return res.status(400).json({ error: 'Title, content, and target audience are required' });
    }

    Announcement.create({
        title,
        content,
        target,
        authorId: req.user.id,
        authorType: req.user.role || 'admin',
        publishDate: new Date()
    })
    .then(announcement => {
        res.status(201).json(announcement);
    })
    .catch(error => {
        console.error('Error creating announcement:', error);
        res.status(500).json({ error: 'Failed to create announcement' });
    });
});

// Get a specific announcement
router.get('/:id', auth, (req, res, next) => {
    Announcement.findByPk(req.params.id)
    .then(announcement => {
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }
        res.json(announcement);
    })
    .catch(error => {
        console.error('Error fetching announcement:', error);
        res.status(500).json({ error: 'Failed to fetch announcement' });
    });
});

// Update an announcement (admin only)
router.put('/:id', auth, authorize(['admin']), (req, res, next) => {
    const { title, content, target } = req.body;
    
    Announcement.findByPk(req.params.id)
    .then(announcement => {
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }

        // Allow admins to update any announcement; otherwise only the author may update
        if (req.user.role !== 'admin' && announcement.authorId !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to update this announcement' });
        }

        return announcement.update({
            title,
            content,
            target,
            updatedAt: new Date()
        });
    })
    .then(updatedAnnouncement => {
        res.json(updatedAnnouncement);
    })
    .catch(error => {
        console.error('Error updating announcement:', error);
        res.status(500).json({ error: 'Failed to update announcement' });
    });
});

// Delete an announcement (admin only)
router.delete('/:id', auth, authorize(['admin']), (req, res, next) => {
    Announcement.findByPk(req.params.id)
    .then(announcement => {
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }

        // Allow admins to delete any announcement; otherwise only the author may delete
        if (req.user.role !== 'admin' && announcement.authorId !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to delete this announcement' });
        }

        return announcement.destroy();
    })
    .then(() => {
        res.json({ message: 'Announcement deleted successfully' });
    })
    .catch(error => {
        console.error('Error deleting announcement:', error);
        res.status(500).json({ error: 'Failed to delete announcement' });
    });
});

module.exports = router;
