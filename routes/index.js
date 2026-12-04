const express = require('express');
const router = express.Router();

// Original homepage
router.get('/', function(req, res) {
    res.render('index', {
        title: 'StudentWallet'
    });
});

// Test route
router.get('/test', function(req, res) {
    res.send('StudentWallet routes are working!');
});

module.exports = router;