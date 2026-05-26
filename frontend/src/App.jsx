import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Signup from './components/Signup'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import Products from './components/Products'
import Sales from './components/Sales'
import StockStatus from './components/StockStatus'
import DailyReport from './components/DailyReport'
import StockReport from './components/StockReport'
import api from './services/api'

function App() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkSession = async () => {
            try {
                const res = await api.get('/user/session')
                if (res.data.user) {
                    setUser(res.data.user)
                }
            } catch (err) {
                setUser(null)
            } finally {
                setLoading(false)
            }
        }
        checkSession()
    }, [])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-xl text-gray-600">Loading...</div>
            </div>
        )
    }

    return (
        <Router>
            {!user ? (
                <Routes>
                    <Route path="/signup" element={<Signup />} />
                    <Route path="*" element={<Login onLogin={(u) => setUser(u)} />} />
                </Routes>
            ) : (
                <>
                    <Navbar user={user} onLogout={() => setUser(null)} />
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/sales" element={<Sales />} />
                        <Route path="/stock-status" element={<StockStatus />} />
                        <Route path="/daily-report" element={<DailyReport />} />
                        <Route path="/stock-report" element={<StockReport />} />
                        <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                </>
            )}
        </Router>
    )
}

export default App
