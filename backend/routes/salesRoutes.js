const express = require('express')
const router = express.Router()
const { createSale, getSales, getSale, updateSale, deleteSale, getDailySalesReport } = require('../controllers/salesController')

router.post('/', createSale)
router.get('/', getSales)
router.get('/daily-report', getDailySalesReport)
router.get('/:id', getSale)
router.put('/:id', updateSale)
router.delete('/:id', deleteSale)

module.exports = router
