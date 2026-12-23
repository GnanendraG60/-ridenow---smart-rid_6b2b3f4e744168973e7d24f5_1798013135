require('dotenv').config();
const mongoose = require('mongoose');
const { Bus, Route, Trip } = require('./models/bus.model');

const data = [
    ['Sapthagiri Travels', 40, 'tirupati', 'hyderabad', '20:30', 900],
    ['Coastal Line', 36, 'tirupati', 'vijayawada', '21:00', 700],
    ['City Connect', 32, 'chennai', 'tirupati', '07:00', 250]
];
const save = (Model, find, doc) => Model.updateOne(find, { $setOnInsert: doc }, { upsert: true });

(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    for (const [name, totalSeats, from, to, time, fare] of data) {
        await save(Bus, { name }, { name, totalSeats });
        await save(Route, { from, to }, { from, to });
        for (let day = 1; day <= 7; day++) {
            const date = new Date(Date.now() + day * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
            const departure = new Date(`${date}T${time}:00+05:30`);
            await save(Trip, { busName: name, from, to, departure }, { busName: name, totalSeats, from, to, departure, fare });
        }
    }
    console.log('Buses added');
    await mongoose.disconnect();
})();
