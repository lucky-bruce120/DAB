import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Dashboard() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/dashboard/overview')
                setData(res.data)
            } catch (err) {
                console.error('Failed to fetch dashboard data')
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const statCards = [
        {
            title: 'Total Products', value: data?.totalProducts ?? 0,
            bg: 'from-blue-500 to-blue-600', link: '/products',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        },
        {
            title: 'Categories', value: data?.totalCategories ?? 0,
            bg: 'from-indigo-500 to-indigo-600', link: '/products',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        },
        {
            title: 'Total Sales', value: data?.totalSales ?? 0,
            bg: 'from-green-500 to-green-600', link: '/sales',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
        },
        {
            title: 'Total Revenue', value: `${(data?.totalRevenue ?? 0).toLocaleString()} RWF`,
            bg: 'from-purple-500 to-purple-600', link: '/daily-report',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        },
        {
            title: 'Today Sales', value: data?.todaySales ?? 0,
            bg: 'from-teal-500 to-teal-600', link: '/daily-report',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        },
        {
            title: 'Today Revenue', value: `${(data?.todayRevenue ?? 0).toLocaleString()} RWF`,
            bg: 'from-cyan-500 to-cyan-600', link: '/daily-report',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        },
        {
            title: 'Stock Items', value: data?.totalStockItems ?? 0,
            bg: 'from-yellow-500 to-yellow-600', link: '/stock-status',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        },
        {
            title: 'Remaining Stock', value: data?.totalRemainingStock ?? 0,
            bg: 'from-orange-500 to-orange-600', link: '/stock-report',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        },
        {
            title: 'Low Stock Items', value: data?.lowStockItems ?? 0,
            bg: (data?.lowStockItems ?? 0) > 0 ? 'from-red-500 to-red-600' : 'from-gray-500 to-gray-600',
            link: '/stock-report',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        },
        {
            title: 'Out of Stock', value: data?.outOfStock ?? 0,
            bg: (data?.outOfStock ?? 0) > 0 ? 'from-rose-600 to-red-700' : 'from-gray-500 to-gray-600',
            link: '/stock-report',
            icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        }
    ]

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-xl text-gray-600">Loading dashboard...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-8">
            <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Dashboard</h1>
                    <p className="text-gray-500 mt-1 text-sm sm:text-base">Complete system overview and key metrics</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                    {statCards.map((card, i) => (
                        <Link key={i} to={card.link} className="block group">
                            <div className={`bg-gradient-to-br ${card.bg} rounded-xl shadow-md p-4 sm:p-5 text-white transition transform hover:scale-105 hover:shadow-lg`}>
                                <div className="flex items-center justify-between mb-3">
                                    <svg className="w-5 h-5 sm:w-6 sm:h-6 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">{card.icon}</svg>
                                    <span className="text-xl sm:text-2xl font-bold truncate ml-2">{card.value}</span>
                                </div>
                                <p className="text-xs sm:text-sm font-medium opacity-90">{card.title}</p>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8">
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-700 mb-4">Top Selling Products</h2>
                        {data?.topSelling?.length > 0 ? (
                            <div className="space-y-3">
                                {data.topSelling.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-medium">{i + 1}</span>
                                            <span className="text-sm font-medium text-gray-700">{item.productName}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm text-gray-600">{item.totalSold} sold</span>
                                            <span className="text-xs text-gray-400 ml-2">{item.revenue?.toLocaleString()} RWF</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 text-center py-8">No sales data yet</p>
                        )}
                    </div>
                    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-700 mb-4">Recent Sales</h2>
                        {data?.recentSales?.length > 0 ? (
                            <div className="space-y-3">
                                {data.recentSales.map((s, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
                                            </svg>
                                            <span className="text-sm text-gray-700 truncate">{s.product?.productName || 'Unknown'}</span>
                                        </div>
                                        <div className="text-right shrink-0 ml-2">
                                            <span className="text-sm font-medium text-gray-800">{s.soldTotalPrice?.toLocaleString()} RWF</span>
                                            <span className="text-xs text-gray-400 ml-2">{new Date(s.salesDate).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 text-center py-8">No recent sales</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
