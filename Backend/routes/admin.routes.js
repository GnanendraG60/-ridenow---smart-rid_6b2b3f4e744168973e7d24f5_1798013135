const router = require('express').Router();
const { authUser } = require('../middlewares/auth.middleware');
const captainModel = require('../models/captain.model');
const { Trip, Booking, Bus, Route } = require('../models/bus.model');

const allow = (...roles) => (req, res, next) =>
    roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Not allowed' });
const handle = (fn) => (req, res) => fn(req, res).catch(err => res.status(400).json({ message: err.message }));
const own = (user) => user.role === 'admin' ? {} : { operator: user._id };

router.use(authUser);

router.get('/drivers', allow('admin'), handle(async (req, res) => {
    res.json(await captainModel.find().select('fullname email licenseNumber vehicle approved'));
}));

router.patch('/drivers/:id', allow('admin'), handle(async (req, res) => {
    await captainModel.updateOne({ _id: req.params.id }, { approved: req.body.approved === true });
    res.json({ ok: true });
}));

router.get('/trips', allow('admin', 'operator'), handle(async (req, res) => {
    res.json(await Trip.find({ ...own(req.user), departure: { $gte: new Date() } }).sort({ departure: 1 }).limit(100));
}));

for (const [path, Model, fields] of [['buses', Bus, ['name', 'totalSeats']], ['routes', Route, ['from', 'to']]]) {
    router.get(`/${path}`, allow('admin', 'operator'), handle(async (req, res) => {
        res.json(await Model.find(own(req.user)));
    }));
    router.post(`/${path}`, allow('admin', 'operator'), handle(async (req, res) => {
        const data = Object.fromEntries(fields.map(k => [k, req.body[k]]));
        res.status(201).json(await Model.create({ ...data, operator: req.user._id }));
    }));
    router.delete(`/${path}/:id`, allow('admin', 'operator'), handle(async (req, res) => {
        await Model.deleteOne({ _id: req.params.id, ...own(req.user) });
        res.json({ ok: true });
    }));
}

router.post('/trips', allow('admin', 'operator'), handle(async (req, res) => {
    const { busId, routeId, departure, fare } = req.body;
    const bus = await Bus.findOne({ _id: busId, ...own(req.user) });
    const route = await Route.findOne({ _id: routeId, ...own(req.user) });
    if (!bus || !route) return res.status(400).json({ message: 'Choose your bus and route' });
    if (!(new Date(departure) > new Date())) return res.status(400).json({ message: 'Departure must be in the future' });
    res.status(201).json(await Trip.create({ busName: bus.name, totalSeats: bus.totalSeats, from: route.from, to: route.to, departure, fare, operator: bus.operator }));
}));

router.delete('/trips/:id', allow('admin', 'operator'), handle(async (req, res) => {
    if (await Booking.exists({ trip: req.params.id })) {
        return res.status(400).json({ message: 'This trip has bookings and cannot be deleted' });
    }
    await Trip.deleteOne({ _id: req.params.id, ...own(req.user) });
    res.json({ ok: true });
}));

module.exports = router;
