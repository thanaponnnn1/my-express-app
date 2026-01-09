const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    username: { type: String },
    password: { type: String },
    role: { type: String, enum: ['admin', 'users'], default: 'users' },
    isApproved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('users', userSchema);