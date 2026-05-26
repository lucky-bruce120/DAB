const Product = require('../models/productModel')
const StockStatus = require('../models/stockStatusModel')

const createProduct = async (req, res) => {
    try {
        const { productName, category, quantity, unitPrice, totalPrice } = req.body
        const product = await Product.create({
            productName,
            category,
            quantity,
            unitPrice,
            totalPrice
        })

        await StockStatus.create({
            product: product._id,
            availableQuantity: quantity,
            soldQuantity: 0,
            remainingQuantity: quantity
        })

        res.status(201).json({ product, message: 'Product added and stock created' })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getProducts = async (req, res) => {
    try {
        const products = await Product.find()
        res.status(200).json(products)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }
        res.status(200).json(product)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }
        res.status(200).json(product)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id) // statements like product.findbyidanddelete are used to delete the product from the database and return the deleted product. if the product is not found, it will return null. if the product is found and deleted, it will return the deleted product. if the product is not found, it will return a 404 error with a message 'Product not found'. if the product is found and deleted, it will also delete the associated stock status by finding the stock status with the product id and deleting it. finally, it will return a 200 status with a message 'Product and associated stock deleted successfully'. if there is any error during this process, it will return a 400 status with the error message.
        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }
        await StockStatus.findOneAndDelete({ product: req.params.id })
        res.status(200).json({ message: 'Product and associated stock deleted successfully' })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

module.exports = { createProduct, getProducts, getProduct, updateProduct, deleteProduct }
