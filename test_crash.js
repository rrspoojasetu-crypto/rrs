const mongoose = require('mongoose');
const dotenv = require('dotenv');
// Adjust path to models if needed
const User = require('./models/User');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const run = async () => {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected');

        const userData = {
            fullName: 'Test User',
            email: 'testcrash' + Date.now() + '@example.com',
            password: 'password123',
            role: 'seeker'
        };

        console.log('Creating user...');
        const user = await User.create(userData);
        console.log('User created:', user._id);

    } catch (e) {
        console.error('Caught Error:', e);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected');
    }
};

run();
