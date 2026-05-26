import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Navbar({ user, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const location = useLocation()
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await api.post('/user/logout')
            onLogout()
            navigate('/')
        } catch (err) {
            console.error('Logout failed')
        }
    }

    const linkClass = (path) =>
        `block px-3 py-2 rounded-lg text-sm font-medium transition duration-200 ${
            location.pathname === path
                ? 'bg-white/20 text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'
        }`

    const links = [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/products', label: 'Products' },
        { to: '/sales', label: 'Sales' },
        { to: '/stock-status', label: 'Stock Status' },
        { to: '/daily-report', label: 'Sales Report' },
        { to: '/stock-report', label: 'Stock Report' }
    ]

    return (
        <nav className="bg-gradient-to-r from-blue-800 to-purple-800 shadow-lg">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <Link to="/dashboard" className="text-white font-bold text-lg shrink-0">
                        DAB Enterprise
                    </Link>

                    <div className="hidden md:flex items-center space-x-2">
                        {links.map(link => (
                            <Link key={link.to} to={link.to} className={linkClass(link.to)}>
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center space-x-4">
                        <span className="text-white/80 text-sm truncate max-w-[150px]">Welcome, {user?.username}</span>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition duration-200 shrink-0"
                        >
                            Logout
                        </button>
                    </div>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
                    >
                        {menuOpen ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>

                {menuOpen && (
                    <div className="md:hidden pb-4 border-t border-white/10 pt-2 mt-2">
                        {links.map(link => (
                            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)} className={linkClass(link.to)}>
                                {link.label}
                            </Link>
                        ))}
                        <div className="border-t border-white/10 my-2 pt-2">
                            <span className="block px-3 py-2 text-sm text-white/60">Welcome, {user?.username}</span>
                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-3 py-2 text-sm text-red-300 hover:text-red-200 hover:bg-white/10 rounded-lg transition duration-200"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navbar
