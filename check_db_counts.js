const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });
const User = require('./models/User');
const Service = require('./models/Service');
const RitualRequest = require('./models/RitualRequest');

const checkCounts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected.');

        const priestCount = await User.countDocuments({ role: 'priest' });
        const seekerCount = await User.countDocuments({ role: 'seeker' });
        const serviceCount = await Service.countDocuments({});
        const requestCount = await RitualRequest.countDocuments({});

        console.log('📊 DB Counts:');
        console.log(`- Priests: ${priestCount}`);
        console.log(`- Seekers: ${seekerCount}`);
        console.log(`- Services: ${serviceCount}`);
        console.log(`- Requests: ${requestCount}`);

        if (priestCount === 0 || seekerCount === 0 || serviceCount === 0) {
            console.log('❌ Data missing!');
            process.exit(1);
        }
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};
checkCounts();
