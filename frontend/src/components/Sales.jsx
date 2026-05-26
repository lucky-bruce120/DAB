import { useState, useEffect } from 'react'
import api from '../services/api'

function Sales() {
    const [products, setProducts] = useState([])
    const [sales, setSales] = useState([])
    const [stockInfo, setStockInfo] = useState(null)
    const [form, setForm] = useState({ product: '', soldQuantity: '', soldUnitPrice: '', salesDate: new Date().toISOString().split('T')[0] })
    const [message, setMessage] = useState('')
    const [maxQty, setMaxQty] = useState(0)

    useEffect(() => {
        fetchProducts()
        fetchSales()
    }, [])

    const fetchProducts = async () => {
        try {
            const res = await api.get('/product')
            setProducts(res.data)
        } catch (err) {
            console.error('Failed to fetch products')
        }
    }

    const fetchSales = async () => {
        try {
            const res = await api.get('/sales')
            setSales(res.data)
        } catch (err) {
            console.error('Failed to fetch sales')
        }
    }

    const fetchStockInfo = async (productId) => {
        try {
            const res = await api.get(`/stockStatus/by-product/${productId}`)
            setStockInfo(res.data)
            setMaxQty(res.data.remainingQuantity)
        } catch (err) {
            setStockInfo(null)
            setMaxQty(0)
        }
    }

    const handleChange = async (e) => {
        const { name, value } = e.target
        if (name === 'product') {
            const prod = products.find(p => p._id === value)
            setForm(prev => ({
                ...prev,
                product: value,
                soldUnitPrice: prod ? prod.unitPrice.toString() : ''
            }))
            if (value) {
                await fetchStockInfo(value)
            } else {
                setStockInfo(null)
                setMaxQty(0)
            }
        } else {
            setForm(prev => ({ ...prev, [name]: value }))
        }
    }

    const soldTotalPrice = (parseFloat(form.soldQuantity) || 0) * (parseFloat(form.soldUnitPrice) || 0)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')
        const qty = parseFloat(form.soldQuantity)
        if (qty > maxQty) {
            setMessage(`Cannot sell more than ${maxQty} items. Only ${maxQty} in stock.`)
            return
        }
        try {
            const payload = {
                product: form.product,
                soldQuantity: qty,
                soldUnitPrice: parseFloat(form.soldUnitPrice),
                soldTotalPrice: soldTotalPrice,
                salesDate: form.salesDate || new Date().toISOString()
            }
            await api.post('/sales', payload)
            setMessage('Sale recorded successfully!')
            setForm({ product: '', soldQuantity: '', soldUnitPrice: '', salesDate: new Date().toISOString().split('T')[0] })
            setStockInfo(null)
            setMaxQty(0)
            fetchSales()
            fetchProducts()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to record sale')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8">Sales Management</h1>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-6">Record New Sale</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Product</label>
                                <select name="product" value={form.product} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                    <option value="">Select product</option>
                                    {products.map(p => (
                                        <option key={p._id} value={p._id}>{p.productName}</option>
                                    ))}
                                </select>
                            </div>
                            {stockInfo && (
                                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm text-blue-700">
                                        <span className="font-semibold">Stock Info:</span> {stockInfo.remainingQuantity} items remaining
                                        {stockInfo.remainingQuantity <= 5 && (
                                            <span className="text-red-600 font-semibold"> (Low stock!)</span>
                                        )}
                                    </p>
                                </div>
                            )}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">
                                    Sold Quantity {maxQty > 0 && <span className="text-gray-400">(Max: {maxQty})</span>}
                                </label>
                                <input type="number" name="soldQuantity" value={form.soldQuantity} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required min="1" max={maxQty || undefined} />
                                {parseFloat(form.soldQuantity) > maxQty && maxQty > 0 && (
                                    <p className="text-red-500 text-xs mt-1">Exceeds available stock ({maxQty})</p>
                                )}
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Sold Unit Price (RWF)</label>
                                <input type="number" name="soldUnitPrice" value={form.soldUnitPrice} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" step="0.01" />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Sales Date</label>
                                <input type="date" name="salesDate" value={form.salesDate} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Sold Total Price (RWF)</label>
                                <input type="number" value={soldTotalPrice.toFixed(2)} readOnly
                                    className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-600" />
                            </div>
                            {message && (
                                <div className={`mb-4 p-3 rounded-lg text-sm ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {message}
                                </div>
                            )}
                            <button type="submit"
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition duration-200">
                                Record Sale
                            </button>
                        </form>
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-6">Sales History</h2>
                        <div className="overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="px-3 sm:px-4 py-3 text-left text-gray-600 font-medium">Product</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Qty</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium hidden sm:table-cell">Unit Price</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Total</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium hidden sm:table-cell">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sales.map((s) => (
                                        <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-3 sm:px-4 py-3 text-gray-800">{s.product?.productName || 'N/A'}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800">{s.soldQuantity}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800 hidden sm:table-cell">{s.soldUnitPrice?.toLocaleString()}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800 font-medium">{s.soldTotalPrice?.toLocaleString()}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-600 hidden sm:table-cell">{new Date(s.salesDate).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                    {sales.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-8 text-center text-gray-400">No sales recorded yet</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Sales
