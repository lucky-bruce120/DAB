import { useState, useEffect, useRef } from 'react'
import { jsPDF } from 'jspdf'
import { applyPlugin } from 'jspdf-autotable'
applyPlugin(jsPDF)
import api from '../services/api'

function StockReport() {
    const [report, setReport] = useState([])
    const [loading, setLoading] = useState(true)
    const [totalStats, setTotalStats] = useState(null)
    const tableRef = useRef(null)

    useEffect(() => {
        fetchReport()
    }, [])

    const fetchReport = async () => {
        setLoading(true)
        try {
            const res = await api.get('/stockStatus/report')
            setReport(res.data)
            const stats = {
                totalItems: res.data.length,
                totalStored: res.data.reduce((s, i) => s + i.storedQuantity, 0),
                totalSold: res.data.reduce((s, i) => s + i.soldQuantity, 0),
                totalRemaining: res.data.reduce((s, i) => s + i.remainingQuantity, 0),
                lowStock: res.data.filter(i => i.remainingQuantity <= 5).length,
                outOfStock: res.data.filter(i => i.remainingQuantity === 0).length
            }
            setTotalStats(stats)
        } catch (err) {
            console.error('Failed to fetch stock report')
        } finally {
            setLoading(false)
        }
    }

    const generatePDF = () => {
        const doc = new jsPDF('landscape')
        const pageWidth = doc.internal.pageSize.getWidth()

        doc.setFontSize(20)
        doc.setTextColor(30, 64, 175)
        doc.text('DAB Enterprise Ltd', pageWidth / 2, 20, { align: 'center' })
        doc.setFontSize(14)
        doc.setTextColor(100)
        doc.text('Stock Status Report', pageWidth / 2, 30, { align: 'center' })
        doc.setFontSize(10)
        doc.text(`Generated on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, pageWidth / 2, 38, { align: 'center' })

        if (totalStats) {
            const statsY = 46
            doc.setFontSize(9)
            doc.setTextColor(80)
            const statLine1 = `Total Products: ${totalStats.totalItems}  |  Total Stored: ${totalStats.totalStored}  |  Total Sold: ${totalStats.totalSold}`
            const statLine2 = `Total Remaining: ${totalStats.totalRemaining}  |  Low Stock Items: ${totalStats.lowStock}  |  Out of Stock: ${totalStats.outOfStock}`
            doc.text(statLine1, pageWidth / 2, statsY, { align: 'center' })
            doc.text(statLine2, pageWidth / 2, statsY + 6, { align: 'center' })
        }

        const tableColumn = ['#', 'Product Name', 'Stored Quantity', 'Sold Quantity', 'Remaining Quantity', 'Status']
        const tableRows = report.map((item, index) => [
            index + 1,
            item.productName,
            item.storedQuantity,
            item.soldQuantity,
            item.remainingQuantity,
            item.remainingQuantity === 0 ? 'Out of Stock' :
                item.remainingQuantity <= 5 ? 'Low Stock' : 'In Stock'
        ])

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: totalStats ? 56 : 42,
            styles: { fontSize: 9, cellPadding: 3 },
            headStyles: { fillColor: [30, 64, 175], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [245, 247, 250] },
            columnStyles: {
                0: { cellWidth: 12, halign: 'center' },
                4: { halign: 'right' },
                3: { halign: 'right' },
                2: { halign: 'right' }
            }
        })

        const finalY = doc.lastAutoTable.finalY || 200
        doc.setFontSize(9)
        doc.setTextColor(150)
        doc.text('DAB Enterprise Ltd - Sales Management System', pageWidth / 2, finalY + 15, { align: 'center' })
        doc.text('Kigali City, Rwanda', pageWidth / 2, finalY + 21, { align: 'center' })

        doc.save('stock-status-report.pdf')
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8">Stock Status Report</h1>

                {totalStats && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                        <div className="bg-white rounded-lg shadow p-3 sm:p-4 text-center">
                            <p className="text-xs text-gray-500">Products</p>
                            <p className="text-lg sm:text-xl font-bold text-blue-600">{totalStats.totalItems}</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-3 sm:p-4 text-center">
                            <p className="text-xs text-gray-500">Stored</p>
                            <p className="text-lg sm:text-xl font-bold text-indigo-600">{totalStats.totalStored}</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-3 sm:p-4 text-center">
                            <p className="text-xs text-gray-500">Sold</p>
                            <p className="text-lg sm:text-xl font-bold text-purple-600">{totalStats.totalSold}</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-3 sm:p-4 text-center">
                            <p className="text-xs text-gray-500">Remaining</p>
                            <p className="text-lg sm:text-xl font-bold text-green-600">{totalStats.totalRemaining}</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-3 sm:p-4 text-center">
                            <p className="text-xs text-gray-500">Low Stock</p>
                            <p className={`text-lg sm:text-xl font-bold ${totalStats.lowStock > 0 ? 'text-orange-600' : 'text-gray-600'}`}>{totalStats.lowStock}</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-3 sm:p-4 text-center">
                            <p className="text-xs text-gray-500">Out of Stock</p>
                            <p className={`text-lg sm:text-xl font-bold ${totalStats.outOfStock > 0 ? 'text-red-600' : 'text-gray-600'}`}>{totalStats.outOfStock}</p>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <div>
                            <h2 className="text-base sm:text-lg font-semibold text-gray-700">Current Stock Overview</h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Product Name, Stored Quantity, Sold Quantity, Remaining Quantity</p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <button onClick={fetchReport}
                                className="flex-1 sm:flex-none px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition">
                                Refresh
                            </button>
                            <button onClick={generatePDF}
                                className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-purple-700 transition">
                                Download PDF
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto -mx-4 sm:mx-0" ref={tableRef}>
                        <table className="w-full text-sm" id="stock-table">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="px-3 sm:px-4 py-3 text-left text-gray-600 font-medium">#</th>
                                    <th className="px-3 sm:px-4 py-3 text-left text-gray-600 font-medium">Product Name</th>
                                    <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Stored Qty</th>
                                    <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Sold Qty</th>
                                    <th className="px-3 sm:px-4 py-3 text-right text-gray-600 font-medium">Remaining Qty</th>
                                    <th className="px-3 sm:px-4 py-3 text-center text-gray-600 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center text-gray-400">Loading...</td>
                                    </tr>
                                ) : report.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center text-gray-400">No stock data available</td>
                                    </tr>
                                ) : (
                                    report.map((item, index) => (
                                        <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-3 sm:px-4 py-3 text-gray-600">{index + 1}</td>
                                            <td className="px-3 sm:px-4 py-3 text-gray-800 font-medium">{item.productName}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800">{item.storedQuantity}</td>
                                            <td className="px-3 sm:px-4 py-3 text-right text-gray-800">{item.soldQuantity}</td>
                                            <td className={`px-3 sm:px-4 py-3 text-right font-medium ${item.remainingQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {item.remainingQuantity}
                                            </td>
                                            <td className="px-3 sm:px-4 py-3 text-center">
                                                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                                    item.remainingQuantity === 0 ? 'bg-red-100 text-red-700' :
                                                    item.remainingQuantity <= 5 ? 'bg-orange-100 text-orange-700' :
                                                    'bg-green-100 text-green-700'
                                                }`}>
                                                    {item.remainingQuantity === 0 ? 'Out of Stock' :
                                                     item.remainingQuantity <= 5 ? 'Low Stock' : 'In Stock'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StockReport
