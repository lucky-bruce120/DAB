import { useState, useEffect } from 'react'
import api from '../services/api'

function Products() {
    const [products, setProducts] = useState([])
    const [form, setForm] = useState({ productName: '', category: '', quantity: '', unitPrice: '' })
    const [message, setMessage] = useState('')
    const [editModal, setEditModal] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)
    const [editForm, setEditForm] = useState({ productName: '', category: '', quantity: '', unitPrice: '' })

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            const res = await api.get('/product')
            setProducts(res.data)
        } catch (err) {
            console.error('Failed to fetch products')
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'quantity' || name === 'unitPrice'
                ? {
                    totalPrice: name === 'quantity'
                        ? (value * (prev.unitPrice || 0)).toString()
                        : ((prev.quantity || 0) * value).toString()
                }
                : {})
        }))
    }

    const totalPrice = (parseFloat(form.quantity) || 0) * (parseFloat(form.unitPrice) || 0)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')
        try {
            const payload = {
                productName: form.productName,
                category: form.category,
                quantity: parseFloat(form.quantity),
                unitPrice: parseFloat(form.unitPrice),
                totalPrice: totalPrice
            }
            await api.post('/product', payload)
            setMessage('Product added successfully with stock entry!')
            setForm({ productName: '', category: '', quantity: '', unitPrice: '' })
            fetchProducts()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to add product')
        }
    }

    const openEditModal = (product) => {
        setEditingProduct(product)
        setEditForm({
            productName: product.productName,
            category: product.category,
            quantity: product.quantity,
            unitPrice: product.unitPrice
        })
        setEditModal(true)
    }

    const handleEditSave = async (e) => {
        e.preventDefault()
        try {
            const payload = {
                productName: editForm.productName,
                category: editForm.category,
                quantity: parseFloat(editForm.quantity),
                unitPrice: parseFloat(editForm.unitPrice),
                totalPrice: (parseFloat(editForm.quantity) || 0) * (parseFloat(editForm.unitPrice) || 0)
            }
            await api.put(`/product/${editingProduct._id}`, payload)
            setEditModal(false)
            setEditingProduct(null)
            setMessage('Product updated successfully!')
            fetchProducts()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Update failed')
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product? Associated stock will also be deleted.')) return
        try {
            await api.delete(`/product/${id}`)
            setMessage('Product deleted successfully!')
            fetchProducts()
        } catch (err) {
            setMessage(err.response?.data?.message || 'Delete failed')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8">Product Management</h1>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-6">Add New Product</h2>
                        <p className="text-sm text-gray-500 mb-4">The quantity entered here will automatically create a stock entry.</p>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Product Name</label>
                                <input type="text" name="productName" value={form.productName} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Category</label>
                                <select name="category" value={form.category} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                    <option value="">Select category</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Accessories">Accessories</option>
                                    <option value="Computers">Computers</option>
                                    <option value="Phones">Phones</option>
                                </select>
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Initial Stock Quantity</label>
                                <input type="number" name="quantity" value={form.quantity} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="1" />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Unit Price (RWF)</label>
                                <input type="number" name="unitPrice" value={form.unitPrice} onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" step="0.01" />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Total Price (RWF)</label>
                                <input type="number" value={totalPrice.toFixed(2)} readOnly
                                    className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-600" />
                            </div>
                            {message && (
                                <div className={`mb-4 p-3 rounded-lg text-sm ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {message}
                                </div>
                            )}
                            <button type="submit"
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition duration-200">
                                Add Product
                            </button>
                        </form>
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-6">Product List</h2>
                        <div className="overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="px-3 sm:px-4 py-3 text-left text-gray-600 font-medium">Name</th>
                                        <th className="px-3 sm:px-4 py-3 text-left text-gray-600 font-medium hidden sm:table-cell">Category</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Qty</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium hidden sm:table-cell">Unit Price</th>
                                        <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Total</th>
                                        <th className="px-3 sm:px-4 py-3 text-center text-gray-600 font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p) => (
                                        <tr key={p._id} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-3 sm:px-4 py-3 text-gray-800">{p.productName}</td>
                                            <td className="px-3 sm:px-4 py-3 text-gray-600 hidden sm:table-cell">{p.category}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800">{p.quantity}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800 hidden sm:table-cell">{p.unitPrice?.toLocaleString()}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800 font-medium">{(p.totalPrice || p.quantity * p.unitPrice)?.toLocaleString()}</td>
                                            <td className="px-3 sm:px-4 py-3 text-center">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => openEditModal(p)}
                                                        className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600">
                                                        Edit
                                                    </button>
                                                    <button onClick={() => handleDelete(p._id)}
                                                        className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600">
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {products.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-8 text-center text-gray-400">No products added yet</td>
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
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Edit Product</h3>
                        <form onSubmit={handleEditSave}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Product Name</label>
                                <input type="text" name="productName" value={editForm.productName}
                                    onChange={(e) => setEditForm({ ...editForm, productName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Category</label>
                                <select name="category" value={editForm.category}
                                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                    <option value="">Select category</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Accessories">Accessories</option>
                                    <option value="Computers">Computers</option>
                                    <option value="Phones">Phones</option>
                                </select>
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Quantity</label>
                                <input type="number" name="quantity" value={editForm.quantity}
                                    onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Unit Price (RWF)</label>
                                <input type="number" name="unitPrice" value={editForm.unitPrice}
                                    onChange={(e) => setEditForm({ ...editForm, unitPrice: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required min="0" step="0.01" />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Total Price (RWF)</label>
                                <input type="number"
                                    value={((parseFloat(editForm.quantity) || 0) * (parseFloat(editForm.unitPrice) || 0)).toFixed(2)}
                                    readOnly
                                    className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-600" />
                            </div>
                            <div className="flex gap-3">
                                <button type="button" onClick={() => { setEditModal(false); setEditingProduct(null) }}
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

export default Products
