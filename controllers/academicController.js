const Academic = require('../models/Academic');

// Get all academic records
exports.getAllAcademics = async (req, res) => {
  try {
    const academics = await Academic.findAll();
    res.json(academics);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch academic records' });
  }
};

// Create a new academic record
exports.createAcademic = async (req, res) => {
  try {
    const academic = await Academic.create(req.body);
    res.status(201).json(academic);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create academic record' });
  }
};

// Get an academic record by ID
exports.getAcademicById = async (req, res) => {
  try {
    const academic = await Academic.findByPk(req.params.id);
    if (!academic) return res.status(404).json({ error: 'Academic record not found' });
    res.json(academic);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch academic record' });
  }
};

// Update an academic record
exports.updateAcademic = async (req, res) => {
  try {
    const academic = await Academic.findByPk(req.params.id);
    if (!academic) return res.status(404).json({ error: 'Academic record not found' });
    await academic.update(req.body);
    res.json(academic);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update academic record' });
  }
};

// Delete an academic record
exports.deleteAcademic = async (req, res) => {
  try {
    const academic = await Academic.findByPk(req.params.id);
    if (!academic) return res.status(404).json({ error: 'Academic record not found' });
    await academic.destroy();
    res.json({ message: 'Academic record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete academic record' });
  }
};
