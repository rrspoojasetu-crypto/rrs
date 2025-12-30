const mongoose = require('mongoose');

const ritualRequestSchema = mongoose.Schema({
    seeker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true,
    },
    ritualType: { // Name of the service, stored for convenience
        type: String,
        required: true,
    },
    details: {
        type: String,
        required: true,
    },
    dateRequired: {
        type: Date,
        required: true,
    },
    timeRequired: {
        type: String,
        required: true,
    },
    placeAddress: {
        type: String,
        required: true,
    },
    powerAvailable: {
        type: String,
        enum: ['Yes', 'No', 'Uncertain'],
        required: true,
    },
    broadbandAvailable: {
        type: String,
        enum: ['Yes', 'No', 'Uncertain'],
        required: true,
    },
    signalStrength: {
        type: String,
        enum: ['Strong', 'Moderate', 'Weak'],
        required: true,
    },
    otherInfo: {
        type: String,
    },
    budgetRange: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        required: true,
    },
    preferredCommunity: {
        type: String,
    },
    caste: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'completed', 'cancelled'],
        default: 'pending',
    },
    googleMeetLink: {
        type: String,
    },
    priest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {
    timestamps: true,
});

const RitualRequest = mongoose.model('RitualRequest', ritualRequestSchema);

module.exports = RitualRequest;
