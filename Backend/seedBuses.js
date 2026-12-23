require('dotenv').config();
const mongoose = require('mongoose');
const { Trip } = require('./models/bus.model');

(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    const trips = [];
    for (let day = 1; day <= 30; day++) {
        const date = new Date(Date.now() + day * 86400000).toISOString().slice(0, 10);
        for (const [from, to, time, fare] of [
            ['tirupati', 'bangalore', '08:00', 450],
            ['tirupati', 'chennai', '10:00', 250],
            ['bangalore', 'tirupati', '18:00', 450]
        ]) {
            trips.push({ busName: 'RideNow Express', from, to, fare, departure: new Date(`${date}T${time}:00+05:30`) });
        }
    }
    for (const t of trips) {
        await Trip.updateOne({ from: t.from, to: t.to, departure: t.departure }, { $setOnInsert: t }, { upsert: true });
    }
    console.log('Sample buses added');
    await mongoose.disconnect();
})();
