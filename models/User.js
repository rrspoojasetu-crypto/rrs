const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    clerkId: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: false, // Managed by Clerk
    },
    role: {
        type: String,
        enum: ['seeker', 'priest', 'admin', 'unassigned'],
        default: 'unassigned',
    },
    phone: {
        type: String,
    },
    // Profile Fields
    gender: String,
    dob: Date,
    address: String,
    religion: String,
    community: String,
    subSect: String,
    gotra: String,
    nakshatra: String,
    rashi: String,
    languages: [String],
    initials: String,
    nationality: String,

    // Additional fields for Priest
    specialization: [String], // Maps to rituals
    experience: Number,
    qualificationRegular: String,
    qualificationDharmic: String,
    preferredTiming: String,
    occupation: String,
    bio: String,
    rating: String,
    isVerified: {
        type: Boolean,
        default: false,
    },
    // Activity tracking
    lastLogin: {
        type: Date,
        default: Date.now,
    },
    loginCount: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Encrypt password using bcrypt
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

module.exports = User;
