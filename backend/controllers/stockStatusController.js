const StockStatus = require('../models/stockStatusModel')
const Product = require('../models/productModel')

const createStockStatus = async (req, res) => {
    try {
        const { product, quantity } = req.body
        if (!quantity || quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be greater than 0' })
        }

        const existing = await StockStatus.findOne({ product })
        if (existing) {
            existing.availableQuantity += quantity
            existing.remainingQuantity += quantity
            await existing.save()

            const prod = await Product.findById(product)
            if (prod) {
                prod.quantity += quantity
                prod.totalPrice = prod.quantity * prod.unitPrice
                await prod.save()
            }

            return res.status(200).json({ message: 'Stock updated successfully', stockStatus: existing })
        }

        const prod = await Product.findById(product)
        if (!prod) {
            return res.status(404).json({ message: 'Product not found' })
        }

        const stockStatus = await StockStatus.create({
            product,
            availableQuantity: quantity,
            soldQuantity: 0,
            remainingQuantity: quantity
        })

        prod.quantity = quantity
        prod.totalPrice = quantity * prod.unitPrice
        await prod.save()

        res.status(201).json(stockStatus)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getStockStatuses = async (req, res) => {
    try {
        const stockStatuses = await StockStatus.find().populate('product', 'productName category quantity unitPrice')
        res.status(200).json(stockStatuses)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getStockStatus = async (req, res) => {
    try {
        const stockStatus = await StockStatus.findById(req.params.id).populate('product', 'productName category quantity unitPrice')
        if (!stockStatus) {
            return res.status(404).json({ message: 'Stock status not found' })
        }
        res.status(200).json(stockStatus)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getStockByProduct = async (req, res) => {
    try {
        const stockStatus = await StockStatus.findOne({ product: req.params.productId })
            .populate('product', 'productName category quantity unitPrice')
        if (!stockStatus) {
            return res.status(404).json({ message: 'Stock not found for this product' })
        }
        res.status(200).json(stockStatus)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const updateStockStatus = async (req, res) => {
    try {
        const stockStatus = await StockStatus.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!stockStatus) {
            return res.status(404).json({ message: 'Stock status not found' })
        }
        res.status(200).json(stockStatus)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const deleteStockStatus = async (req, res) => {
    try {
        const stockStatus = await StockStatus.findByIdAndDelete(req.params.id)
        if (!stockStatus) {
            return res.status(404).json({ message: 'Stock status not found' })
        }
        res.status(200).json({ message: 'Stock status deleted successfully' })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getStockStatusReport = async (req, res) => {
    try {
        const stockStatuses = await StockStatus.find()
            .populate('product', 'productName quantity')
            .select('availableQuantity soldQuantity remainingQuantity product')

        const report = stockStatuses.map(item => ({
            productName: item.product ? item.product.productName : 'Unknown',
            storedQuantity: item.product ? item.product.quantity : 0,
            soldQuantity: item.soldQuantity,
            remainingQuantity: item.remainingQuantity
        }))

        res.status(200).json(report)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

module.exports = {
    createStockStatus, getStockStatuses, getStockStatus, getStockByProduct,
    updateStockStatus, deleteStockStatus, getStockStatusReport
}
