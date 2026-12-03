const User = require('../models/User');

exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (
            typeof username !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'All fields are required.'
            });
        }

        if (password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters and no more than 72 bytes.'
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.trim().toLowerCase() },
                { username: username.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Username or email already exists.'
            });
        }

        const user = new User({
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password
        });

        await user.save();

        return res.status(201).json({
            message: 'Registration successful!',
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Username or email already exists.'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Invalid registration information.'
            });
        }

        console.error('Registration failed:', error.name);

        return res.status(500).json({
            message: 'Registration failed. Please try again.'
        });
    }
};