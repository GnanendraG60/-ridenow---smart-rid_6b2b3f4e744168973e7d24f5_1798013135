const router = require('express').Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/user.model');
const Captain = require('../models/captain.model');
const Ride = require('../models/ride.model');
const BlackList = require('../models/blackListToken.model');
const { Booking } = require('../models/bus.model');
const { Promo, Message, Alert } = require('../models/extras.model');

const handle = fn => (req, res) => fn(req, res).catch(e => res.status(400).json({ message: e.message }));
const only = role => (req, res, next) => req.role === role ? next() : res.status(403).json({ message: 'Not allowed' });

router.use(async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (await BlackList.exists({ token })) throw new Error();
        const { _id } = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(_id);
        req.me = user || await Captain.findById(_id);
        if (!req.me) throw new Error();
        req.role = user ? user.role : 'captain';
        next();
    } catch { res.status(401).json({ message: 'Unauthorized' }); }
});

const owner = req => req.role === 'captain' ? { captain: req.me._id } : { user: req.me._id };

router.get('/me', handle(async (req, res) => {
    const rides = await Ride.find(owner(req)).sort({ createdAt: -1 }).limit(20);
    const bookings = await Booking.find({ user: req.me._id, status: 'confirmed' }).populate('trip');
    res.json({ role: req.role, available: req.me.status === 'active', rides, bookings });
}));

router.get('/invoice/:type/:id', handle(async (req, res) => {
    let lines;
    if (req.params.type === 'ride') {
        const r = await Ride.findOne({ _id: req.params.id, ...owner(req), status: 'completed' });
        if (!r) throw new Error('No completed ride found');
        lines = [`From: ${r.pickup}`, `To: ${r.destination}`, `Vehicle: ${r.vehicleType}`, `Amount: INR ${r.fare}`];
    } else {
        const b = await Booking.findOne({ _id: req.params.id, user: req.me._id, status: 'confirmed' }).populate('trip');
        if (!b) throw new Error('No booking found');
        lines = [`Bus: ${b.trip?.busName}`, `Route: ${b.trip?.from} - ${b.trip?.to}`, `Seats: ${b.seats.join(', ')}`, `Amount: INR ${b.amount}`];
    }
    res.type('text/plain').send(['RideNow Invoice', `Invoice no: ${req.params.id}`, ...lines].join('\n'));
}));

router.route('/chat/:rideId').all(handle_chat).get(handle(async (req, res) => {
    res.json(await Message.find({ ride: req.params.rideId }).sort({ createdAt: 1 }).limit(200));
})).post(handle(async (req, res) => {
    res.json(await Message.create({ ride: req.params.rideId, from: req.role === 'captain' ? 'driver' : 'rider', text: req.body.text }));
}));
async function handle_chat(req, res, next) {
    const ok = mongoose.isValidObjectId(req.params.rideId) &&
        await Ride.exists({ _id: req.params.rideId, ...owner(req), status: { $in: ['accepted', 'ongoing'] } }).catch(() => null);
    ok ? next() : res.status(403).json({ message: 'Chat is open only during your active ride' });
}

router.post('/sos', handle(async (req, res) => {
    await Alert.create({ by: req.me.email, role: req.role, location: String(req.body.location || 'unknown') });
    res.json({ message: 'Alert sent to the RideNow admin. In danger, call 112.' });
}));

router.patch('/availability', only('captain'), handle(async (req, res) => {
    await Captain.updateOne({ _id: req.me._id }, { status: req.body.available === true ? 'active' : 'inactive' });
    res.json({ ok: true });
}));

router.get('/admin', only('admin'), handle(async (req, res) => {
    const sum = (Model, match, field) => Model.aggregate([{ $match: match }, { $group: { _id: null, count: { $sum: 1 }, total: { $sum: field } } }]);
    res.json({
        rides: (await sum(Ride, { status: 'completed' }, '$fare'))[0],
        bus: (await sum(Booking, { status: 'confirmed' }, '$amount'))[0],
        users: await User.find().select('email role'),
        alerts: await Alert.find().sort({ createdAt: -1 }).limit(20),
        promos: await Promo.find()
    });
}));

router.post('/promos', only('admin'), handle(async (req, res) => {
    res.json(await Promo.create({ code: req.body.code, percent: req.body.percent }));
}));

module.exports = router;
