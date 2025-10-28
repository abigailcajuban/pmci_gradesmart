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

/* Serve forgot password page */
router.get('/forgot-password', function(req, res) {
  res.redirect('/forgot-password.html');
});

router.get('/forgot-password.html', function(req, res) {
  res.sendFile(path.join(__dirname, '..', 'views', 'forgot-password.html'));
});

/* Serve reset password page */
router.get('/reset-password', function(req, res) {
  res.redirect('/reset-password.html');
});

router.get('/reset-password.html', function(req, res) {
  res.sendFile(path.join(__dirname, '..', 'views', 'reset-password.html'));
});

module.exports = router;
