const mongoose = require('mongoose')

const salesSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    soldQuantity: {
        type: Number,
        required: true
    },
    soldUnitPrice: {
        type: Number,
        required: true
    },
    soldTotalPrice: {
        type: Number,
        required: true
    },
    salesDate: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('Sales', salesSchema)
