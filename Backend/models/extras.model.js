const { Schema, model } = require('mongoose');
const opts = { timestamps: true };
module.exports = {
    Promo: model('promo', new Schema({ code: { type: String, required: true, unique: true, uppercase: true, trim: true }, percent: { type: Number, required: true, min: 1, max: 50 } }, opts)),
    Message: model('message', new Schema({ ride: { type: Schema.Types.ObjectId, ref: 'ride', required: true }, from: String, text: { type: String, required: true, maxlength: 500 } }, opts)),
    Alert: model('alert', new Schema({ by: String, role: String, location: String }, opts))
};
