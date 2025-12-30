const { ClerkExpressWithAuth } = require('@clerk/clerk-sdk-node');
const User = require('../models/User');

const clerkAuth = ClerkExpressWithAuth();

const protect = async (req, res, next) => {
    clerkAuth(req, res, async (err) => {
        if (err) {
            return res.status(401).json({ message: 'Clerk Auth Failed', error: err.message });
        }

        if (!req.auth.userId) {
            return res.status(401).json({ message: 'Not authorized, no token' });
        }

        try {
            // Find user by clerkId
            req.user = await User.findOne({ clerkId: req.auth.userId }).select('-password');

            // If user not found in DB but has valid Clerk ID, we might need to sync them
            // For now, if not found, we attach just the clerkId and handle specific logic in controllers
            // Or we can error out if strict sync is expected. 
            // Better: attach dbUser if found.

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    });
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

const priest = (req, res, next) => {
    if (req.user && (req.user.role === 'priest' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as a priest' });
    }
};

module.exports = { protect, admin, priest };
