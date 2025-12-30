const mongoose = require('mongoose');

const serviceCategorySchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    icon: {
        type: String,
        default: 'Star',
    },
    color: {
        type: String,
        default: 'text-blue-600',
    },
    bgColor: {
        type: String,
        default: 'bg-blue-50',
    },
}, {
    timestamps: true,
});

const ServiceCategory = mongoose.model('ServiceCategory', serviceCategorySchema);

module.exports = ServiceCategory;
