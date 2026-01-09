const mongoose = require('mongoose')
const { Schema } = mongoose

const productSchema = new Schema({
    name:        { type: String , required: true},
    price:       { type: Number , required: true},
    image:       { type: String , required: true},
    stock:    { type: Number , required: true},
    description: { type: String }
},{
    timestamps: true
})

module.exports = mongoose.model('product', productSchema)