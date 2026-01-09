const mongoose = require('mongoose')
const { Schema } = mongoose

const orderSchema = new Schema({
    productName:    { type: String , required: true},
    productID:      { type: String , required: true},
    stock:          { type: Number , required: true},
    username:       { type: String , required: true},
    userID:         { type: String , required: true}
},{
    timestamps: true
})

module.exports = mongoose.model('order', orderSchema)