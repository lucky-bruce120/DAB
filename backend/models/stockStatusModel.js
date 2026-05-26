const mongoose = require('mongoose')

const stockStatusSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    availableQuantity: {
        type: Number,
        required: true
    },
    soldQuantity: {
        type: Number,
        required: true
    },
    remainingQuantity: {
        type: Number,
        required: true
    }
})

module.exports = mongoose.model('StockStatus', stockStatusSchema)
