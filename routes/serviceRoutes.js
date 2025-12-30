const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const ServiceCategory = require('../models/ServiceCategory');
const { protect, admin } = require('../middleware/authMiddleware');

// @desc    Get all services
// @route   GET /api/services
// @access  Public
router.get('/', async (req, res) => {
    try {
        const services = await Service.find({}).populate('category');
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all categories
// @route   GET /api/services/categories
// @access  Public
router.get('/categories', async (req, res) => {
    try {
        const categories = await ServiceCategory.find({});
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a service
// @route   POST /api/services
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
    const { name, description, duration, price, category_id } = req.body;

    try {
        const service = new Service({
            name,
            description,
            duration,
            price,
            category: category_id,
        });

        const createdService = await service.save();
        res.status(201).json(createdService);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a category
// @route   POST /api/services/categories
// @access  Private/Admin
router.post('/categories', protect, admin, async (req, res) => {
    const { name, description, icon, color, bg_color } = req.body;

    try {
        const category = new ServiceCategory({
            name,
            description,
            icon,
            color,
            bgColor: bg_color,
        });

        const createdCategory = await category.save();
        res.status(201).json(createdCategory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    const { name, description, duration, price, category_id } = req.body;

    try {
        const service = await Service.findById(req.params.id);

        if (service) {
            service.name = name || service.name;
            service.description = description || service.description;
            service.duration = duration || service.duration;
            service.price = price || service.price;
            service.category = category_id || service.category;

            const updatedService = await service.save();
            res.json(updatedService);
        } else {
            res.status(404).json({ message: 'Service not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (service) {
            await service.deleteOne();
            res.json({ message: 'Service removed' });
        } else {
            res.status(404).json({ message: 'Service not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
