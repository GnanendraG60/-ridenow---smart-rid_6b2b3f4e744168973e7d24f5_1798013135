// usage: node makeRole.js someone@example.com admin|operator|rider
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user.model');

(async () => {
    const [email = '', role] = process.argv.slice(2);
    await mongoose.connect(process.env.MONGODB_URI);
    if (!['admin', 'operator', 'rider'].includes(role)) console.log('Role must be admin, operator or rider');
    else {
        const r = await User.updateOne({ email: email.toLowerCase() }, { role });
        console.log(r.matchedCount ? 'Role updated' : 'No rider account with that email');
    }
    await mongoose.disconnect();
})();
