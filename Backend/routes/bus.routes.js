const router = require('express').Router();
const { authUser } = require('../middlewares/auth.middleware');
const { Trip, Booking } = require('../models/bus.model');

const { Promo } = require('../models/extras.model');
const handle = (fn) => (req, res) => fn(req, res).catch(err => res.status(500).json({ message: err.message }));

router.use(authUser);

router.get('/routes', handle(async (req, res) => {
    res.json(await Trip.aggregate([{ $match: { departure: { $gte: new Date() } } }, { $group: { _id: { from: '$from', to: '$to' } } }]));
}));

router.get('/search', handle(async (req, res) => {
    const { from = '', to = '', date } = req.query;
    const start = new Date(`${date}T00:00:00+05:30`);
    if (isNaN(start)) return res.status(400).json({ message: 'Choose a valid date' });
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    res.json(await Trip.find({
        from: String(from).toLowerCase().trim(),
        to: String(to).toLowerCase().trim(),
        departure: { $gte: new Date(Math.max(start, Date.now())), $lt: end }
    }).sort({ departure: 1 }));
}));

router.post('/book', handle(async (req, res) => {
    const { tripId, seats } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.departure < new Date()) return res.status(404).json({ message: 'Trip not available' });
    const valid = Array.isArray(seats) && seats.length > 0 && seats.length <= 6 &&
        new Set(seats).size === seats.length &&
        seats.every(s => Number.isInteger(s) && s >= 1 && s <= trip.totalSeats);
    if (!valid) return res.status(400).json({ message: 'Choose 1 to 6 valid seats' });

    const code = String(req.body.promo || '').trim().toUpperCase();
    const promo = code ? await Promo.findOne({ code }) : null;
    if (code && !promo) return res.status(400).json({ message: 'Invalid promo code' });

    // one atomic update, so two riders cannot take the same seat
    const locked = await Trip.findOneAndUpdate(
        { _id: tripId, bookedSeats: { $nin: seats } },
        { $push: { bookedSeats: { $each: seats } } }
    );
    if (!locked) return res.status(409).json({ message: 'A selected seat was just taken. Search again.' });

    try {
        res.status(201).json(await Booking.create({ user: req.user._id, trip: tripId, seats, amount: Math.round(seats.length * trip.fare * (100 - (promo?.percent || 0)) / 100) }));
    } catch (err) {
        await Trip.updateOne({ _id: tripId }, { $pull: { bookedSeats: { $in: seats } } });
        throw err;
    }
}));

router.get('/bookings', handle(async (req, res) => {
    res.json(await Booking.find({ user: req.user._id }).populate('trip').sort({ createdAt: -1 }));
}));

router.post('/cancel', handle(async (req, res) => {
    const booking = await Booking.findOne({ _id: req.body.bookingId, user: req.user._id, status: 'confirmed' }).populate('trip');
    if (!booking || !booking.trip || booking.trip.departure < new Date()) {
        return res.status(400).json({ message: 'This booking cannot be cancelled' });
    }
    const done = await Booking.findOneAndUpdate({ _id: booking._id, status: 'confirmed' }, { status: 'cancelled' });
    if (done) await Trip.updateOne({ _id: booking.trip._id }, { $pull: { bookedSeats: { $in: booking.seats } } });
    res.json({ message: 'Booking cancelled' });
}));

module.exports = router;
