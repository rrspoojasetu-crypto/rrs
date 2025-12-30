const mongoose = require('mongoose');
const dotenv = require('dotenv');
const ServiceCategory = require('./models/ServiceCategory');
const Service = require('./models/Service');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const categories = [
    { name: 'Nitya Karma (Daily Rituals)', icon: 'Flame', color: 'text-orange-600', bg_color: 'bg-orange-50', description: 'Daily sacred rituals' },
    { name: 'Nimitta Karma (Votive Rituals)', icon: 'Star', color: 'text-yellow-600', bg_color: 'bg-yellow-50', description: 'Special votive rituals' },
    { name: 'Apara Karma (Ancestral Rites)', icon: 'Heart', color: 'text-purple-600', bg_color: 'bg-purple-50', description: 'Rites for ancestors' },
    { name: 'Vishesha Dinagalu / Saptaha', icon: 'BookOpen', color: 'text-blue-600', bg_color: 'bg-blue-50', description: 'Special occasions and discourses' },
    { name: 'Bhajane & Haadugalu', icon: 'Users', color: 'text-green-600', bg_color: 'bg-green-50', description: 'Devotional music and gatherings' },
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // Seed Categories
        await ServiceCategory.deleteMany({});
        const createdCategories = await ServiceCategory.insertMany(categories);
        console.log('Categories Seeded');

        // Create Map of Category Name -> ID
        const categoryMap = {};
        createdCategories.forEach(cat => {
            categoryMap[cat.name] = cat._id;
        });

        // Seed Services
        await Service.deleteMany({});
        const services = [
            // Nitya Karma
            {
                name: 'Ganapati Homa',
                description: 'Ritual to remove obstacles',
                duration: '1 Hour',
                price: 2500,
                category: categoryMap['Nitya Karma (Daily Rituals)']
            },
            {
                name: 'Navagraha Homa',
                description: 'Ritual to appease the nine planets',
                duration: '2 Hours',
                price: 5000,
                category: categoryMap['Nitya Karma (Daily Rituals)']
            },

            // Nimitta Karma
            {
                name: 'Satyanarayana Puja',
                description: 'Worship of Lord Vishnu for prosperity',
                duration: '2 Hours',
                price: 3000,
                category: categoryMap['Nimitta Karma (Votive Rituals)']
            },
            {
                name: 'Ayush Homa',
                description: 'Ritual for longevity and removal of health issues',
                duration: '1.5 Hours',
                price: 3500,
                category: categoryMap['Nimitta Karma (Votive Rituals)']
            },

            // Apara Karma
            {
                name: 'Shraddha',
                description: 'Annual ritual for ancestors',
                duration: '2 Hours',
                price: 2000,
                category: categoryMap['Apara Karma (Ancestral Rites)']
            },

            // Vishesha Dinagalu
            {
                name: 'Gita Parayana',
                description: 'Recitation of Bhagavad Gita',
                duration: '3 Hours',
                price: 1500,
                category: categoryMap['Vishesha Dinagalu / Saptaha']
            },

            // Bhajane
            {
                name: 'Bhajana Seve',
                description: 'Devotional singing service',
                duration: '2 Hours',
                price: 1000,
                category: categoryMap['Bhajane & Haadugalu']
            },
        ];

        await Service.insertMany(services);
        console.log('Services Seeded');

        // Seed Admin User
        const adminExists = await User.findOne({ email: 'admin@admin.com' });
        if (!adminExists) {
            // ...
            // (Keeping admin logic, just ensuring variable names don't conflict)
        }

        // Admin recreation logic below...
        await User.deleteOne({ email: 'admin@admin.com' });
        await User.create({
            fullName: 'Admin User',
            email: 'admin@admin.com',
            password: 'admin123',
            role: 'admin',
            clerkId: 'mock_admin_clerk_id'
        });
        console.log('Admin User Seeded: admin@admin.com / admin123');

        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
