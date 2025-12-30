const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars from the backend folder
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');

const runTest = async () => {
    console.log('--- Starting Atlas Persistence Verification ---');
    console.log('URI:', process.env.MONGO_URI ? 'Loaded (Hidden)' : 'MISSING');

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected Successfully');

        // 1. Create Test User
        const testUserEmail = `test_${Date.now()}@example.com`;
        const testClerkId = `test_clerk_${Date.now()}`;

        console.log(`\nAttempting to create user: ${testUserEmail}`);

        const newUser = await User.create({
            fullName: 'Atlas Test User',
            email: testUserEmail,
            clerkId: testClerkId,
            role: 'seeker',
            lastLogin: Date.now(),
            loginCount: 1
        });

        console.log('✅ User Created:', newUser._id);
        console.log('   lastLogin:', newUser.lastLogin);
        console.log('   loginCount:', newUser.loginCount);

        // 2. Fetch User
        const foundUser = await User.findOne({ email: testUserEmail });
        if (foundUser) {
            console.log('✅ User Fetched from DB:', foundUser.email);
        } else {
            console.error('❌ User NOT found in DB after creation!');
        }

        // 3. Cleanup
        await User.deleteOne({ _id: newUser._id });
        console.log('✅ Test User Cleaned up');

        console.log('\n--- Verification PASSED ---');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Verification FAILED');
        console.error(error);
        process.exit(1);
    }
};

runTest();
