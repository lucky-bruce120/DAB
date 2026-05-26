import { useState } from 'react'
import api from '../services/api'

function DailyReport() {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [report, setReport] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const fetchReport = async () => {
        setLoading(true)
        setError('')
        try {
            const res = await api.get(`/sales/daily-report?date=${date}`)
            setReport(res.data)
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate report')
            setReport(null)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Daily Sales Report</h1>
                <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                    <div className="flex items-end gap-4 flex-wrap">
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">Select Date</label>
                            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <button onClick={fetchReport} disabled={loading}
                            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition duration-200 disabled:opacity-50">
                            {loading ? 'Generating...' : 'Generate Report'}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">{error}</div>
                )}

                {report && (
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-gray-700">
                                Sales for {report.date}
                            </h2>
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Total Sales</p>
                                <p className="text-2xl font-bold text-green-600">{report.totalSales?.toLocaleString()} RWF</p>
                                <p className="text-sm text-gray-500">Items sold: {report.totalItems}</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="px-4 py-3 text-left text-gray-600 font-medium">Product</th>
                                        <th className="px-4 py-3 text-left text-gray-600 font-medium">Category</th>
                                        <th className="px-4 py-3 text-right text-gray-600 font-medium">Qty Sold</th>
                                        <th className="px-4 py-3 text-right text-gray-600 font-medium">Unit Price</th>
                                        <th className="px-4 py-3 text-right text-gray-600 font-medium">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.sales?.map((sale) => (
                                        <tr key={sale._id} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-4 py-3 text-gray-800">{sale.product?.productName || 'N/A'}</td>
                                            <td className="px-4 py-3 text-gray-600">{sale.product?.category || 'N/A'}</td>
                                            <td className="px-4 py-3 text-right text-gray-800">{sale.soldQuantity}</td>
                                            <td className="px-4 py-3 text-right text-gray-800">{sale.soldUnitPrice?.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-right text-gray-800 font-medium">{sale.soldTotalPrice?.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    {report.sales?.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-8 text-center text-gray-400">No sales for this date</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DailyReport
