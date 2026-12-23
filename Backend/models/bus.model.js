const mongoose = require('mongoose');

const trip = new mongoose.Schema({
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    busName: { type: String, required: true },
    from: { type: String, required: true, lowercase: true, trim: true },
    to: { type: String, required: true, lowercase: true, trim: true },
    departure: { type: Date, required: true },
    fare: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, default: 32 },
    bookedSeats: [Number]
});

const booking = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'busTrip', required: true },
    seats: [Number],
    amount: Number,
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
}, { timestamps: true });

const bus = new mongoose.Schema({
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    name: { type: String, required: true, trim: true },
    totalSeats: { type: Number, required: true, min: 1, max: 60 }
});

const route = new mongoose.Schema({
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    from: { type: String, required: true, lowercase: true, trim: true },
    to: { type: String, required: true, lowercase: true, trim: true }
});

module.exports = {
    Bus: mongoose.model('bus', bus),
    Route: mongoose.model('busRoute', route),
    Trip: mongoose.model('busTrip', trip),
    Booking: mongoose.model('busBooking', booking)
};
