const Sales = require('../models/salesModel')
const Product = require('../models/productModel')
const StockStatus = require('../models/stockStatusModel')

const createSale = async (req, res) => {
    try {
        const { product, soldQuantity, soldUnitPrice, soldTotalPrice, salesDate } = req.body

        const stock = await StockStatus.findOne({ product })
        if (!stock) {
            return res.status(400).json({ message: 'Product not found in stock. Add stock first.' })
        }
        if (soldQuantity > stock.remainingQuantity) {
            return res.status(400).json({
                message: `Insufficient stock! Only ${stock.remainingQuantity} items remaining.`
            })
        }

        const sale = await Sales.create({
            product,
            soldQuantity,
            soldUnitPrice,
            soldTotalPrice,
            salesDate
        })

        stock.soldQuantity = (stock.soldQuantity || 0) + soldQuantity
        stock.remainingQuantity = stock.remainingQuantity - soldQuantity
        stock.availableQuantity = stock.remainingQuantity
        await stock.save()

        const prod = await Product.findById(product)
        if (prod) {
            const newQty = prod.quantity - soldQuantity
            await Product.findByIdAndUpdate(product, {
                quantity: newQty,
                totalPrice: newQty * prod.unitPrice
            })
        }

        res.status(201).json(sale)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getSales = async (req, res) => {
    try {
        const sales = await Sales.find().populate('product', 'productName category')
        res.status(200).json(sales)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getSale = async (req, res) => {
    try {
        const sale = await Sales.findById(req.params.id).populate('product', 'productName category')
        if (!sale) {
            return res.status(404).json({ message: 'Sale not found' })
        }
        res.status(200).json(sale)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const updateSale = async (req, res) => {
    try {
        const sale = await Sales.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!sale) {
            return res.status(404).json({ message: 'Sale not found' })
        }
        res.status(200).json(sale)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const deleteSale = async (req, res) => {
    try {
        const sale = await Sales.findByIdAndDelete(req.params.id)
        if (!sale) {
            return res.status(404).json({ message: 'Sale not found' })
        }
        res.status(200).json({ message: 'Sale deleted successfully' })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getDailySalesReport = async (req, res) => {
    try {
        const { date } = req.query
        const queryDate = date ? new Date(date) : new Date()
        const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0))
        const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999))

        const sales = await Sales.find({
            salesDate: { $gte: startOfDay, $lte: endOfDay }
        }).populate('product', 'productName category unitPrice')

        const totalSales = sales.reduce((sum, sale) => sum + sale.soldTotalPrice, 0)

        res.status(200).json({
            date: startOfDay.toISOString().split('T')[0],
            sales,
            totalSales,
            totalItems: sales.reduce((sum, sale) => sum + sale.soldQuantity, 0)
        })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

module.exports = { createSale, getSales, getSale, updateSale, deleteSale, getDailySalesReport }
