const express = require('express');
const router = express.Router();
const RitualRequest = require('../models/RitualRequest');
const { protect, admin } = require('../middleware/authMiddleware');

// @desc    Create a new ritual request
// @route   POST /api/rituals
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const {
            serviceId,
            ritualType,
            details,
            dateRequired,
            timeRequired,
            placeAddress,
            powerAvailable,
            broadbandAvailable,
            signalStrength,
            otherInfo,
            budgetRange,
            preferredCommunity,
            caste,
        } = req.body;

        const ritualRequest = new RitualRequest({
            seeker: req.user._id,
            service: serviceId,
            ritualType,
            details,
            dateRequired,
            timeRequired,
            placeAddress,
            powerAvailable,
            broadbandAvailable,
            signalStrength,
            otherInfo,
            budgetRange,
            preferredCommunity,
            caste,
        });

        const createdRequest = await ritualRequest.save();
        res.status(201).json(createdRequest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get logged in user's requests
// @route   GET /api/rituals/my-requests
// @access  Private
router.get('/my-requests', protect, async (req, res) => {
    try {
        const requests = await RitualRequest.find({ seeker: req.user._id })
            .populate('service')
            .populate('priest', 'fullName email phone bio specialization experience rating'); // Return relevant priest details
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all requests (Admin/Priest)
// @route   GET /api/rituals
// @access  Private (Admin/Priest)
router.get('/', protect, async (req, res) => {
    try {
        // Allow admin and priest to see all requests
        if (req.user.role === 'admin' || req.user.role === 'priest') {
            const requests = await RitualRequest.find({}).populate('seeker', 'fullName email').populate('service').populate('priest', 'fullName email');
            res.json(requests);
        } else {
            res.status(401).json({ message: 'Not authorized' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get assigned rituals for priest
// @route   GET /api/rituals/assigned
// @access  Private (Priest)
router.get('/assigned', protect, async (req, res) => {
    try {
        if (req.user.role !== 'priest') {
            return res.status(401).json({ message: 'Not authorized as priest' });
        }
        const requests = await RitualRequest.find({ priest: req.user._id }).populate('seeker', 'fullName email phone address').populate('service');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get available rituals (pending)
// @route   GET /api/rituals/available
// @access  Private (Priest)
router.get('/available', protect, async (req, res) => {
    try {
        if (req.user.role !== 'priest') {
            return res.status(401).json({ message: 'Not authorized as priest' });
        }
        // Find rituals with status 'pending' and no priest assigned
        const requests = await RitualRequest.find({ status: 'pending', priest: { $exists: false } }).populate('seeker', 'fullName email address').populate('service');
        // OR if priest field is null
        // const requests = await RitualRequest.find({ status: 'pending', priest: null });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Assign ritual to priest
// @route   PUT /api/rituals/:id/assign
// @access  Private (Priest/Admin)
router.put('/:id/assign', protect, async (req, res) => {
    try {
        const ritual = await RitualRequest.findById(req.params.id);

        if (!ritual) {
            return res.status(404).json({ message: 'Ritual not found' });
        }

        if (ritual.priest) {
            return res.status(400).json({ message: 'Ritual already assigned' });
        }

        if (req.user.role === 'priest') {
            ritual.priest = req.user._id;
            ritual.status = 'accepted';
        } else if (req.user.role === 'admin') {
            if (!req.body.priestId) {
                return res.status(400).json({ message: 'Priest ID required for admin assignment' });
            }
            ritual.priest = req.body.priestId;
            ritual.status = 'scheduled'; // Admin assigns -> scheduled
        } else {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updatedRitual = await ritual.save();
        res.json(updatedRitual);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Mark ritual as complete
// @route   PUT /api/rituals/:id/complete
// @access  Private (Priest)
router.put('/:id/complete', protect, async (req, res) => {
    try {
        if (req.user.role !== 'priest') {
            return res.status(401).json({ message: 'Not authorized as priest' });
        }

        const ritual = await RitualRequest.findById(req.params.id);

        if (ritual) {
            if (ritual.priest.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized to update this ritual' });
            }

            ritual.status = 'completed';
            const updatedRitual = await ritual.save();
            res.json(updatedRitual);
        } else {
            res.status(404).json({ message: 'Ritual not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
