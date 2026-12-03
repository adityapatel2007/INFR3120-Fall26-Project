const jwt = require('jsonwebtoken');

// Verify that the user is authenticated
const authenticateToken = (req, res, next) => {

    // Get the authorization header
    const authHeader = req.headers.authorization;

    // Check whether a token was provided
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Access denied. Please log in.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Verify the JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        // Store authenticated user information
        req.user = decoded;

        // Continue to the protected route
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token. Please log in again.'
        });
    }
};

module.exports = authenticateToken;