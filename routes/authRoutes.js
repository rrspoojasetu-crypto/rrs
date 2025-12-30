const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { clerkClient } = require('@clerk/clerk-sdk-node');

// @desc    Sync Clerk user with MongoDB and get profile
// @route   GET /api/auth/me
// @access  Private (Clerk)
router.get('/me', protect, async (req, res) => {
    try {
        let user = req.user; // Attached by middleware if found

        if (user) {
            // User exists, update last login and count
            user.lastLogin = Date.now();
            user.loginCount = (user.loginCount || 0) + 1;
            await user.save();
        } else {
            // User not found in DB, sync from Clerk
            const clerkUser = await clerkClient.users.getUser(req.auth.userId);
            const email = clerkUser.emailAddresses[0].emailAddress;
            const firstName = clerkUser.firstName || '';
            const lastName = clerkUser.lastName || '';
            const fullName = `${firstName} ${lastName}`.trim() || 'User';

            user = await User.create({
                clerkId: req.auth.userId,
                email,
                fullName,
                role: 'unassigned', // Default role until onboarding is complete
                lastLogin: Date.now(),
                loginCount: 1,
            });
        }

        res.json(user);
    } catch (error) {
        console.error('Sync Error:', error);
        res.status(500).json({ message: 'User sync failed', error: error.message });
    }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        const user = req.user;

        console.log(`[Profile Update] User: ${user.email}, Current Role: ${user.role}, Requested Role: ${req.body.role}`);

        // Allow updating role ONLY if currently unassigned
        if (req.body.role) {
            if (user.role === 'unassigned') {
                // Valid roles only
                if (['seeker', 'priest'].includes(req.body.role)) {
                    user.role = req.body.role;
                } else {
                    return res.status(400).json({ message: 'Invalid role selection' });
                }
            } else if (user.role !== req.body.role) {
                // Trying to change role when already assigned
                return res.status(403).json({ message: 'Role cannot be changed once assigned' });
            }
        }

        // Common Fields
        if (req.body.phone) user.phone = req.body.phone;
        if (req.body.address) user.address = req.body.address;
        if (req.body.gender) user.gender = req.body.gender;
        if (req.body.dob) user.dob = req.body.dob;
        if (req.body.religion) user.religion = req.body.religion;
        if (req.body.bio) user.bio = req.body.bio;
        
        // Additional Profile Fields (if sent)
        if (req.body.initials) user.initials = req.body.initials;
        if (req.body.nationality) user.nationality = req.body.nationality;

        // Seeker Fields
        if (user.role === 'seeker') {
            if (req.body.community) user.community = req.body.community;
            if (req.body.subSect) user.subSect = req.body.subSect;
            if (req.body.gotra) user.gotra = req.body.gotra;
            if (req.body.nakshatra) user.nakshatra = req.body.nakshatra;
            if (req.body.rashi) user.rashi = req.body.rashi;
            if (req.body.languages) user.languages = req.body.languages;
        }

        // Priest Fields
        if (user.role === 'priest') {
            if (req.body.specialization) user.specialization = req.body.specialization;
            if (req.body.experience) user.experience = req.body.experience;
            if (req.body.qualificationRegular) user.qualificationRegular = req.body.qualificationRegular;
            if (req.body.qualificationDharmic) user.qualificationDharmic = req.body.qualificationDharmic;
            if (req.body.preferredTiming) user.preferredTiming = req.body.preferredTiming;
            if (req.body.occupation) user.occupation = req.body.occupation;
        }

        const updatedUser = await user.save();
        console.log(`[Profile Update] Success. New Role: ${updatedUser.role}`);
        res.json(updatedUser);

    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({ message: 'Profile update failed', error: error.message });
    }
});

module.exports = router;
