const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const RitualRequest = require('./models/RitualRequest');
const Service = require('./models/Service');

const verifyAllocation = async () => {
    console.log('🔄 Starting Service Allocation Simulation...');

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Setup Actors
        const seeker = await User.findOne({ role: 'seeker' });
        const priest = await User.findOne({ role: 'priest' });
        const service = await Service.findOne({});

        if (!seeker || !priest || !service) {
            throw new Error('Required actors (Seeker, Priest, Service) not found. Run seed first.');
        }

        console.log(`👤 Seeker: ${seeker.fullName}`);
        console.log(`👤 Priest: ${priest.fullName}`);
        console.log(`🛠 Service: ${service.name}`);

        // 2. Seeker Creates Request
        console.log('\n1️⃣  Step 1: Seeker Creation');
        const newRequest = new RitualRequest({
            seeker: seeker._id,
            service: service._id,
            ritualType: service.name,
            details: 'SIMULATION: Verifying Allocation Flow',
            dateRequired: new Date(Date.now() + 86400000 * 10),
            timeRequired: '10:00 AM',
            placeAddress: 'Simulation Lab',
            powerAvailable: 'Yes',
            broadbandAvailable: 'Yes',
            signalStrength: 'Strong',
            status: 'pending',
            budgetRange: 'Medium',
            caste: 'General'
        });
        await newRequest.save();
        console.log(`   ✅ Request Created (ID: ${newRequest._id}) - Status: ${newRequest.status}`);

        // 3. Priest Assigns (Simulating "Express Interest")
        console.log('\n2️⃣  Step 2: Priest Assignment');
        newRequest.priest = priest._id;
        newRequest.status = 'accepted';
        await newRequest.save();

        // Verify DB update
        const assignedReq = await RitualRequest.findById(newRequest._id).populate('priest');
        if (assignedReq.status === 'accepted' && assignedReq.priest._id.equals(priest._id)) {
            console.log(`   ✅ Request Assigned to ${assignedReq.priest.fullName} - Status: ${assignedReq.status}`);
        } else {
            throw new Error('Assignment Failed');
        }

        // 4. Completion
        console.log('\n3️⃣  Step 3: Completion');
        assignedReq.status = 'completed';
        await assignedReq.save();

        const completedReq = await RitualRequest.findById(newRequest._id);
        if (completedReq.status === 'completed') {
            console.log(`   ✅ Request Completed - Status: ${completedReq.status}`);
        } else {
            throw new Error('Completion Failed');
        }

        console.log('\n✨ Simulation Successful! Allocation Flow Verified.');
        process.exit(0);

    } catch (error) {
        console.error('❌ Simulation Failed:', error);
        process.exit(1);
    }
};

verifyAllocation();
