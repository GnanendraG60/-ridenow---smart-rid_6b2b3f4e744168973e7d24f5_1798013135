const userModel = require('../models/user.model');
const captainModel = require('../models/captain.model');
const rideModel = require('../models/ride.model');

const updateProfile = (Model, role) => async (req, res) => {
    const { fullname, email } = req.body;
    const firstname = String(fullname?.firstname || '').trim();
    const lastname = String(fullname?.lastname || '').trim();
    const cleanEmail = String(email || '').toLowerCase().trim();

    if (firstname.length < 3) return res.status(400).json({ message: 'First name must be at least 3 characters long' });
    if (lastname && lastname.length < 3) return res.status(400).json({ message: 'Last name must be at least 3 characters long' });
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return res.status(400).json({ message: 'Invalid email' });

    try {
        const id = req[role]._id;
        if (await Model.exists({ email: cleanEmail, _id: { $ne: id } })) {
            return res.status(400).json({ message: 'That email is already in use' });
        }
        const account = await Model.findById(id);
        account.fullname.firstname = firstname;
        account.fullname.lastname = lastname || undefined;
        account.email = cleanEmail;
        await account.save();
        res.status(200).json(account);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const history = (role) => async (req, res) => {
    try {
        const rides = await rideModel
            .find({ [role]: req[role]._id, status: { $in: ['completed', 'cancelled'] } })
            .sort({ createdAt: -1 })
            .limit(50)
            .populate(role === 'user' ? 'captain' : 'user', 'fullname');
        res.status(200).json(rides);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    updateUser: updateProfile(userModel, 'user'),
    updateCaptain: updateProfile(captainModel, 'captain'),
    userHistory: history('user'),
    captainHistory: history('captain')
};
