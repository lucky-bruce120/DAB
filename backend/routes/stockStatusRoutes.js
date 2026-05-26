const express = require('express')
const router = express.Router()
const { createStockStatus, getStockStatuses, getStockStatus, getStockByProduct, updateStockStatus, deleteStockStatus, getStockStatusReport } = require('../controllers/stockStatusController')

router.post('/', createStockStatus)
router.get('/', getStockStatuses)
router.get('/report', getStockStatusReport)
router.get('/by-product/:productId', getStockByProduct)
router.get('/:id', getStockStatus)
router.put('/:id', updateStockStatus)
router.delete('/:id', deleteStockStatus)

module.exports = router
