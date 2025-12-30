const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Service = require('./models/Service');
const ServiceCategory = require('./models/ServiceCategory');
const RitualRequest = require('./models/RitualRequest');

// --- DATA GENERATORS ---

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Diya', 'Saanvi', 'Anya', 'Aadhya', 'Pari', 'Ananya', 'Myra', 'Ira', 'Meera', 'Riya'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Malhotra', 'Bhat', 'Iyer', 'Reddy', 'Nair', 'Patel', 'Singh', 'Das', 'Roy', 'Chopra', 'Kapoor', 'Joshi'];
const cities = ['Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad'];

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomDate = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

const generateIndianPhone = () => {
    return '9' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
};

// --- SEEDING FUNCTION ---

const seedData = async () => {
    console.log('🌱 Starting Seed Process...');

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Optional: Clear existing data (Comment out if you want to append)
        // await User.deleteMany({ role: { $ne: 'admin' } }); // Keep admins? Or just wipe all for demo?
        // Let's wipe everything for a clean demo state, but maybe warn user? 
        // User asked for "dummy data", usually implies a clean slate or massive addition.
        // Let's wipe RITUALS and SERVICES to key consistent, but maybe keep users?
        // Safest is to wipe generated content.

        console.log('🧹 Clearing Collections...');
        await ServiceCategory.deleteMany({});
        await Service.deleteMany({});
        await RitualRequest.deleteMany({});
        await User.deleteMany({ email: { $regex: '@example.com' } }); // Only delete dummy users

        // 1. Service Categories
        console.log('🛠 Creating Service Categories...');
        const categories = await ServiceCategory.insertMany([
            { name: 'Puja', description: 'Traditional worship rituals', icon: 'Flame', color: 'text-orange-600', bgColor: 'bg-orange-50' },
            { name: 'Homa', description: 'Fire rituals for purification', icon: 'Flame', color: 'text-red-600', bgColor: 'bg-red-50' },
            { name: 'Samskaras', description: 'Rites of passage', icon: 'Baby', color: 'text-blue-600', bgColor: 'bg-blue-50' },
            { name: 'Astrology', description: 'Horoscope and reading', icon: 'Star', color: 'text-purple-600', bgColor: 'bg-purple-50' },
            { name: 'Festivals', description: 'Special occasion pujas', icon: 'Calendar', color: 'text-green-600', bgColor: 'bg-green-50' }
        ]);

        // 2. Services
        console.log('🛠 Creating Services...');
        const servicesData = [
            { name: 'Ganapati Homa', category: categories[1]._id, price: 5001, duration: '2 Hours', description: 'Removes obstacles and brings success.' },
            { name: 'Satyanarayana Puja', category: categories[0]._id, price: 3001, duration: '3 Hours', description: 'For prosperity and family well-being.' },
            { name: 'Griha Pravesh', category: categories[2]._id, price: 11001, duration: '4 Hours', description: 'House warming ceremony.' },
            { name: 'Namkaran', category: categories[2]._id, price: 2501, duration: '1 Hour', description: 'Naming ceremony for newborn.' },
            { name: 'Horoscope Analysis', category: categories[3]._id, price: 1001, duration: '45 Mins', description: 'Detailed chart reading.' },
            { name: 'Navagraha Homa', category: categories[1]._id, price: 7001, duration: '3 Hours', description: 'Pacify the nine planets.' },
            { name: 'Lakshmi Puja', category: categories[0]._id, price: 2101, duration: '1.5 Hours', description: 'For wealth and abundance.' },
            { name: 'Marriage Ceremony', category: categories[2]._id, price: 21001, duration: '6 Hours', description: 'Traditional Vedic wedding.' }
        ];
        const services = await Service.insertMany(servicesData);

        // 3. Users (Priests & Seekers)
        console.log('👥 Creating Users...');

        const priests = [];
        const seekers = [];

        // Create 10 Priests
        for (let i = 0; i < 10; i++) {
            const firstName = getRandomElement(firstNames);
            const lastName = getRandomElement(lastNames);
            const priest = new User({
                fullName: `Pandit ${firstName} ${lastName}`,
                email: `priest${i}_${Date.now()}@example.com`,
                clerkId: `clerk_priest_${i}_${Date.now()}`,
                role: 'priest',
                phone: generateIndianPhone(),
                specialization: [services[0].name, services[1].name],
                experience: getRandomInt(5, 30),
                address: `${getRandomInt(1, 100)}, Temple Road, ${getRandomElement(cities)}`,
                religion: 'Hindu',
                isVerified: true,
                bio: 'Experienced Vedic priest specializing in traditional rituals.',
                rating: (3 + Math.random() * 2).toFixed(1),
                lastLogin: getRandomDate(new Date(2024, 0, 1), new Date()),
                loginCount: getRandomInt(10, 100)
            });
            priests.push(await priest.save());
        }

        // Create 20 Seekers
        for (let i = 0; i < 50; i++) { // Enormous Data Request -> 50 Seekers
            const fName = getRandomElement(firstNames);
            const lName = getRandomElement(lastNames);
            const seeker = new User({
                fullName: `${fName} ${lName}`,
                email: `seeker${i}_${Date.now()}@example.com`,
                clerkId: `clerk_seeker_${i}_${Date.now()}`,
                role: 'seeker',
                phone: generateIndianPhone(),
                address: `${getRandomInt(1, 100)}, Park Street, ${getRandomElement(cities)}`,
                lastLogin: getRandomDate(new Date(2024, 0, 1), new Date()),
                loginCount: getRandomInt(1, 20)
            });
            seekers.push(await seeker.save());
        }

        // 4. Ritual Requests
        console.log('📜 Creating Ritual Requests...');
        const requests = [];
        const statuses = ['pending', 'accepted', 'completed', 'cancelled'];

        // Generate ~100 requests
        for (let i = 0; i < 100; i++) {
            const seeker = getRandomElement(seekers);
            const service = getRandomElement(services);
            const status = getRandomElement(statuses);
            let priest = null;
            let date = getRandomDate(new Date(2023, 0, 1), new Date(2025, 11, 31));

            // Logic for status
            if (status === 'accepted' || status === 'completed') {
                priest = getRandomElement(priests);
                // If completed, date must be in past
                if (status === 'completed' && date > new Date()) {
                    date = getRandomDate(new Date(2023, 0, 1), new Date()); // Reset to past
                }
            }

            const request = new RitualRequest({
                seeker: seeker._id,
                service: service._id,
                ritualType: service.name,
                details: `Please perform ${service.name} for my family.`,
                dateRequired: date,
                timeRequired: `${getRandomInt(6, 18)}:00`,
                placeAddress: seeker.address,
                powerAvailable: getRandomElement(['Yes', 'No']),
                broadbandAvailable: getRandomElement(['Yes', 'No']),
                signalStrength: getRandomElement(['Strong', 'Moderate']),
                budgetRange: getRandomElement(['Low', 'Medium', 'High']),
                caste: 'General',
                status: status,
                priest: priest ? priest._id : undefined,
                created_at: getRandomDate(new Date(2023, 0, 1), date) // Created before required
            });
            requests.push(request);
        }
        await RitualRequest.insertMany(requests);

        console.log('✅ DATABASE SEEDED SUCCESSFULLY!');
        console.log(`- ${categories.length} Categories`);
        console.log(`- ${services.length} Services`);
        console.log(`- ${priests.length} Priests`);
        console.log(`- ${seekers.length} Seekers`);
        console.log(`- ${requests.length} Ritual Requests`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeing Failed:', error);
        process.exit(1);
    }
};

seedData();
