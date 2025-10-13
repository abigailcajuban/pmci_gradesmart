const express = require('express');
const router = express.Router();

const path = require('path');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.redirect('/login');
});

/* GET login page */
router.get('/login', function(req, res) {
  res.sendFile(path.join(__dirname, '..', 'views', 'login.html'));
});

/* Serve login.html directly */
router.get('/login.html', function(req, res) {
  res.sendFile(path.join(__dirname, '..', 'views', 'login.html'));
});

module.exports = router;
