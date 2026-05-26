import { useState, useEffect } from 'react'
import api from '../services/api'

function StockStatus() {
    const [stockStatuses, setStockStatuses] = useState([])
    const [products, setProducts] = useState([])
    const [selectedStock, setSelectedStock] = useState(null)
    const [form, setForm] = useState({ product: '', quantity: '' })
    const [message, setMessage] = useState('')
    const [loadingStock, setLoadingStock] = useState(false)
    const [editModal, setEditModal] = useState(false)
    const [editingStock, setEditingStock] = useState(null)
    const [editForm, setEditForm] = useState({ availableQuantity: '', soldQuantity: '', remainingQuantity: '' })

    useEffect(() => {
        fetchStockStatuses()
        fetchProducts()
    }, [])

    const fetchStockStatuses = async () => {
        try {
            const res = await api.get('/stockStatus')
            setStockStatuses(res.data)
        } catch (err) {
            console.error('Failed to fetch stock statuses')
        }
    }

    const fetchProducts = async () => {
        try {
            const res = await api.get('/product')
            setProducts(res.data)
        } catch (err) {
            console.error('Failed to fetch products')
        }
    }

    const fetchSelectedStock = async (productId) => {
        setLoadingStock(true)
        setSelectedStock(null)
        try {
            const res = await api.get(`/stockStatus/by-product/${productId}`)
            setSelectedStock(res.data)
        } catch (err) {
            setSelectedStock(null)
        } finally {
            setLoadingStock(false)
        }
    }

    const handleChange = async (e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
        if (name === 'product' && value) {
            await fetchSelectedStock(value)
        } else if (name === 'product' && !value) {
            setSelectedStock(null)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')
        try {
            const payload = {
                product: form.product,
                quantity: parseFloat(form.quantity)
            }
            const res = await api.post('/stockStatus', payload)
            const isUpdate = res.data.stockStatus
            setMessage(isUpdate
                ? `${parseFloat(form.quantity)} units added successfully! Current stock: ${res.data.stockStatus.remainingQuantity}`
                : 'Stock created successfully!')
            setForm({ product: '', quantity: '' })
            setSelectedStock(null)
            fetchStockStatuses()
            fetchProducts()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Operation failed')
        }
    }

    const openEditModal = (stock) => {
        setEditingStock(stock)
        setEditForm({
            availableQuantity: stock.availableQuantity,
            soldQuantity: stock.soldQuantity,
            remainingQuantity: stock.remainingQuantity
        })
        setEditModal(true)
    }

    const handleEditSave = async (e) => {
        e.preventDefault()
        try {
            await api.put(`/stockStatus/${editingStock._id}`, {
                availableQuantity: parseFloat(editForm.availableQuantity),
                soldQuantity: parseFloat(editForm.soldQuantity),
                remainingQuantity: parseFloat(editForm.remainingQuantity)
            })
            setEditModal(false)
            setEditingStock(null)
            setMessage('Stock record updated successfully!')
            fetchStockStatuses()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Update failed')
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this stock record?')) return
        try {
            await api.delete(`/stockStatus/${id}`)
            setMessage('Stock record deleted successfully!')
            fetchStockStatuses()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Delete failed')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8">Stock Management</h1>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-2">Add Stock / Replenish</h2>
                        <p className="text-sm text-gray-500 mb-4">
                            Select a product to see current stock, then add more quantity.
                        </p>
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

                            {loadingStock && (
                                <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-500">Loading stock info...</div>
                            )}

                            {selectedStock && !loadingStock && (
                                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <h3 className="text-sm font-semibold text-blue-800 mb-2">Current Stock Status</h3>
                                    <div className="grid grid-cols-3 gap-3 text-center">
                                        <div>
                                            <p className="text-xs text-blue-600">Available</p>
                                            <p className="text-lg font-bold text-blue-800">{selectedStock.availableQuantity}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-blue-600">Sold</p>
                                            <p className="text-lg font-bold text-blue-800">{selectedStock.soldQuantity}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-blue-600">Remaining</p>
                                            <p className={`text-lg font-bold ${selectedStock.remainingQuantity <= 5 ? 'text-red-600' : 'text-blue-800'}`}>
                                                {selectedStock.remainingQuantity}
                                            </p>
                                        </div>
                                    </div>
                                    {selectedStock.remainingQuantity === 0 && (
                                        <p className="text-xs text-red-600 mt-2 font-medium">Out of stock! Add quantity to replenish.</p>
                                    )}
                                </div>
                            )}

                            {!selectedStock && form.product && !loadingStock && (
                                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <p className="text-sm text-yellow-700">New product — no stock record yet. Add initial quantity.</p>
                                </div>
                            )}

                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">
                                    Quantity to Add
                                </label>
                                <input type="number" name="quantity" value={form.quantity} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="1" />
                            </div>

                            {message && (
                                <div className={`mb-4 p-3 rounded-lg text-sm ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {message}
                                </div>
                            )}
                            <button type="submit"
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition duration-200">
                                {selectedStock ? 'Add to Existing Stock' : 'Create Stock Entry'}
                            </button>
                        </form>
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-6">Current Stock</h2>
                        <div className="overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="px-3 sm:px-4 py-3 text-left text-gray-600 font-medium">Product</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Available</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium hidden sm:table-cell">Sold</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Remaining</th>
                                        <th className="px-3 sm:px-4 py-3 text-center text-gray-600 font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stockStatuses.map((s) => (
                                        <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-3 sm:px-4 py-3">
                                                <button onClick={() => openEditModal(s)}
                                                    className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
                                                    {s.product?.productName || 'N/A'}
                                                </button>
                                            </td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800">{s.availableQuantity}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800 hidden sm:table-cell">{s.soldQuantity}</td>
                                            <td className={`px-3 sm:px-4 py-3 text-right font-medium ${s.remainingQuantity <= 5 ? 'text-red-600' : 'text-green-600'}`}>
                                                {s.remainingQuantity}
                                            </td>
                                            <td className="px-3 sm:px-4 py-3 text-center">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => openEditModal(s)}
                                                        className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600">
                                                        Edit
                                                    </button>
                                                    <button onClick={() => handleDelete(s._id)}
                                                        className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600">
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {stockStatuses.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-8 text-center text-gray-400">No stock added yet. Add a product first.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {editModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Edit Stock Record</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            {editingStock?.product?.productName}
                        </p>
                        <form onSubmit={handleEditSave}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Available Quantity</label>
                                <input type="number" name="availableQuantity" value={editForm.availableQuantity}
                                    onChange={(e) => setEditForm({ ...editForm, availableQuantity: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Sold Quantity</label>
                                <input type="number" name="soldQuantity" value={editForm.soldQuantity}
                                    onChange={(e) => setEditForm({ ...editForm, soldQuantity: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Remaining Quantity</label>
                                <input type="number" name="remainingQuantity" value={editForm.remainingQuantity}
                                    onChange={(e) => setEditForm({ ...editForm, remainingQuantity: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" />
                            </div>
                            <div className="flex gap-3">
                                <button type="button" onClick={() => { setEditModal(false); setEditingStock(null) }}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition duration-200">
                                    Cancel
                                </button>
                                <button type="submit"
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition duration-200">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default StockStatus
