const Product = require('../models/productModel')
const Sales = require('../models/salesModel')
const StockStatus = require('../models/stockStatusModel')

const getDashboardOverview = async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments()
        const totalSales = await Sales.countDocuments()
        const totalSalesAmount = await Sales.aggregate([
            { $group: { _id: null, total: { $sum: '$soldTotalPrice' } } }
        ])
        const totalRevenue = totalSalesAmount.length > 0 ? totalSalesAmount[0].total : 0

        const lowStockItems = await StockStatus.countDocuments({ remainingQuantity: { $lte: 5 } })
        const outOfStock = await StockStatus.countDocuments({ remainingQuantity: 0 })
        const totalStockItems = await StockStatus.countDocuments()
        const totalStockQuantity = await StockStatus.aggregate([
            { $group: { _id: null, total: { $sum: '$remainingQuantity' } } }
        ])
        const totalRemainingStock = totalStockQuantity.length > 0 ? totalStockQuantity[0].total : 0

        const categories = await Product.distinct('category')
        const totalCategories = categories.length

        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const todaySales = await Sales.countDocuments({ salesDate: { $gte: today } })
        const todayRevenue = await Sales.aggregate([
            { $match: { salesDate: { $gte: today } } },
            { $group: { _id: null, total: { $sum: '$soldTotalPrice' } } }
        ])
        const todayRevenueTotal = todayRevenue.length > 0 ? todayRevenue[0].total : 0

        const topProducts = await Sales.aggregate([
            { $group: { _id: '$product', totalSold: { $sum: '$soldQuantity' }, revenue: { $sum: '$soldTotalPrice' } } },
            { $sort: { totalSold: -1 } },
            { $limit: 5 }
        ])
        await Product.populate(topProducts, { path: '_id', select: 'productName' })
        const topSelling = topProducts.map(p => ({
            productName: p._id?.productName || 'Unknown',
            totalSold: p.totalSold,
            revenue: p.revenue
        }))

        const recentSales = await Sales.find()
            .populate('product', 'productName')
            .sort({ salesDate: -1 })
            .limit(5)

        res.status(200).json({
            totalProducts,
            totalCategories,
            totalSales,
            totalRevenue,
            todaySales,
            todayRevenue: todayRevenueTotal,
            lowStockItems,
            outOfStock,
            totalStockItems,
            totalRemainingStock,
            topSelling,
            recentSales
        })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

module.exports = { getDashboardOverview }
