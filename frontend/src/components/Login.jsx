import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Login({ onLogin }) {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [forgotMode, setForgotMode] = useState(false)
    const [forgotUsername, setForgotUsername] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [resetSuccess, setResetSuccess] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const res = await api.post('/user/login', { username, password })
            if (res.data.user) {
                onLogin(res.data.user)
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    const handleForgotPassword = async (e) => {
        e.preventDefault()
        setError('')
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match')
            return
        }
        setLoading(true)
        try {
            await api.post('/user/forgot-password', { username: forgotUsername, newPassword })
            setResetSuccess(true)
            setForgotUsername('')
            setNewPassword('')
            setConfirmPassword('')
        } catch (err) {
            setError(err.response?.data?.message || 'Password reset failed')
        } finally {
            setLoading(false)
        }
    }

    const resetView = () => {
        setForgotMode(false)
        setForgotUsername('')
        setNewPassword('')
        setConfirmPassword('')
        setResetSuccess(false)
        setError('')
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900 px-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">DAB Enterprise</h1>
                    <p className="text-gray-500 mt-2">Sales Management System</p>
                </div>

                {forgotMode ? (
                    <div>
                        {resetSuccess ? (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-sm text-green-700 font-medium">Password reset successful! You can now login with your new password.</p>
                                <button onClick={resetView}
                                    className="mt-3 text-sm text-blue-600 hover:text-blue-800 hover:underline">
                                    Back to Login
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleForgotPassword}>
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-semibold mb-2">Username</label>
                                    <input type="text" value={forgotUsername}
                                        onChange={(e) => setForgotUsername(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter your username" required />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-semibold mb-2">New Password</label>
                                    <input type="password" value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter new password" required />
                                </div>
                                <div className="mb-6">
                                    <label className="block text-gray-700 text-sm font-semibold mb-2">Confirm Password</label>
                                    <input type="password" value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Confirm new password" required />
                                </div>
                                {error && (
                                    <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>
                                )}
                                <button type="submit" disabled={loading}
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition duration-200 disabled:opacity-50">
                                    {loading ? 'Resetting...' : 'Reset Password'}
                                </button>
                                <button type="button" onClick={resetView}
                                    className="w-full mt-2 text-sm text-gray-500 hover:text-blue-600 hover:underline py-2">
                                    Back to Login
                                </button>
                            </form>
                        )}
                    </div>
                ) : (
                    <>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-semibold mb-2">Username</label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter username"
                                    required
                                />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-semibold mb-2">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter password"
                                    required
                                />
                            </div>
                            {error && (
                                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>
                            )}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition duration-200 disabled:opacity-50"
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>
                        <div className="text-center mt-4">
                            <button onClick={() => setForgotMode(true)}
                                className="text-sm text-gray-500 hover:text-blue-600 hover:underline">
                                Forgot Password?
                            </button>
                        </div>
                        <p className="text-center mt-4 text-sm text-gray-500">
                            Don't have an account?{' '}
                            <Link to="/signup" className="text-blue-600 font-semibold hover:text-blue-700 hover:underline">
                                Sign Up
                            </Link>
                        </p>
                    </>
                )}
            </div>
        </div>
    )
}

export default Login
