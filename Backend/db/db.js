
const mongoose = require('mongoose');

let isConnected = false;

async function connectToDb() {
    if (isConnected || mongoose.connection.readyState === 1) {
        return;
    }

    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error('MONGODB_URI environment variable is missing');
    }

    try {
        await mongoose.connect(uri);

        isConnected = true;
        console.log('Connected to MongoDB successfully');
    } catch (err) {
        isConnected = false;
        console.error('MongoDB connection error:', err);
        throw err;
    }
}

module.exports = connectToDb;
