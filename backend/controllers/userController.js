const User = require('../models/userModel')
const bcrypt = require('bcryptjs')

const registerUser = async (req, res) => {
    try {
        const { username, password } = req.body

        const existingUser = await User.findOne({ username })
        if (existingUser) {
            return res.status(400).json({ message: 'Username already exists' })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const user = await User.create({
            username,
            password: hashedPassword
        })

        res.status(201).json({ message: 'User registered successfully' })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body

        const user = await User.findOne({ username })
        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password' })
        }

        req.session.user = {
            id: user._id,
            username: user.username
        }

        res.status(200).json({ message: 'Login successful', user: req.session.user })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const logoutUser = async (req, res) => {
    try {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ message: 'Logout failed' })
            }
            res.clearCookie('connect.sid')
            res.status(200).json({ message: 'Logout successful' })
        })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const checkSession = async (req, res) => {
    try {
        if (req.session.user) {
            res.status(200).json({ user: req.session.user })
        } else {
            res.status(200).json({ user: null })
        }
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { username, newPassword } = req.body

        if (!username || !newPassword) {
            return res.status(400).json({ message: 'Username and new password are required' })
        }

        const user = await User.findOne({ username })
        if (!user) {
            return res.status(404).json({ message: 'Username not found' })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, salt)

        user.password = hashedPassword
        await user.save()

        res.status(200).json({ message: 'Password reset successful. You can now login with your new password.' })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

module.exports = { registerUser, loginUser, logoutUser, checkSession, forgotPassword }
