const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');

// Test protected route
router.get('/test', requireAuth, (req, res) => {
    res.status(200).json({
        message: 'Access granted!',
        username: req.user.username,
        email: req.user.email
    });
});

module.exports = router;