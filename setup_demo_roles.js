const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const RitualRequest = require('./models/RitualRequest');
const Service = require('./models/Service');

const setupDemo = async () => {
    console.log('🎭 Setting up Specific Demo Scenario...');

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Configure Priest (Raghav)
        console.log('👤 Configuring Priest (Raghav)...');
        const priestEmail = 'raghavendraanil16@gmail.com';
        let priest = await User.findOne({ email: priestEmail });

        if (!priest) {
            console.log('   Warning: User not found. Creating Raghav...');
            priest = new User({
                fullName: 'Raghav A',
                email: priestEmail,
                clerkId: 'user_36p9jK9YbrX0AQlojSovcMPI7y0',
                role: 'priest',
                specialization: ['Ganapati Homa', 'Satyanarayana Puja'],
                experience: 10,
                bio: 'Demo Priest ready to serve.',
                isVerified: true
            });
            await priest.save();
            console.log(`   ✅ Created ${priest.fullName} as PRIEST`);
        } else {
            priest.role = 'priest';
            priest.specialization = ['Ganapati Homa', 'Satyanarayana Puja'];
            priest.experience = 10;
            priest.bio = 'Demo Priest ready to serve.';
            priest.isVerified = true;
            await priest.save();
            console.log(`   ✅ Updated ${priest.fullName} to PRIEST`);
        }

        // 2. Configure Seeker (Aniverthy)
        console.log('👤 Configuring Seeker (Aniverthy)...');
        const seekerEmail = 'aniverthy.coding@gmail.com';
        let seeker = await User.findOne({ email: seekerEmail });

        if (!seeker) {
            console.log('   Warning: User not found. Creating Aniverthy...');
            seeker = new User({
                fullName: 'Aniverthy Amrutesh',
                email: seekerEmail,
                clerkId: 'user_36p62eWdzJDSOVkwu7JoCNYxtBI',
                role: 'seeker'
            });
            await seeker.save();
            console.log(`   ✅ Created ${seeker.fullName} as SEEKER`);
        } else {
            seeker.role = 'seeker';
            await seeker.save();
            console.log(`   ✅ Updated ${seeker.fullName} to SEEKER`);
        }

        // 3. Create Connecting Data
        if (priest && seeker) {
            console.log('🔗 Creating Demo Ritual Requests...');

            // Fetch a service
            const service = await Service.findOne({});

            // A. Pending Request from Aniverthy (For Raghav to Accept)
            const pendingReq = new RitualRequest({
                seeker: seeker._id,
                service: service._id,
                ritualType: service.name,
                details: 'DEMO: Please accept this request, Raghav.',
                dateRequired: new Date(Date.now() + 86400000 * 2), // 2 days later
                timeRequired: '10:00 AM',
                placeAddress: '123 Demo Lane, Tech City',
                powerAvailable: 'Yes',
                broadbandAvailable: 'Yes',
                signalStrength: 'Strong',
                status: 'pending',
                budgetRange: 'Medium',
                caste: 'General'
            });
            await pendingReq.save();
            console.log('   ✅ Created PENDING request from Aniverthy');

            // B. Assigned Request to Raghav (Already accepted)
            const assignedReq = new RitualRequest({
                seeker: seeker._id,
                service: service._id,
                ritualType: service.name,
                details: 'DEMO: This request is already assigned to you.',
                dateRequired: new Date(Date.now() + 86400000 * 5),
                timeRequired: '09:00 AM',
                placeAddress: seeker.address || 'Demo Address',
                powerAvailable: 'Yes',
                broadbandAvailable: 'Yes',
                signalStrength: 'Strong',
                status: 'accepted',
                priest: priest._id,
                budgetRange: 'High',
                caste: 'General'
            });
            await assignedReq.save();
            console.log('   ✅ Created ASSIGNED request for Raghav');
        }

        console.log('\n✨ Demo Scenario Ready!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Setup Failed:', error);
        process.exit(1);
    }
};

setupDemo();
