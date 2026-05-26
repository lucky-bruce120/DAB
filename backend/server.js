const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const session = require('express-session')
const connectDB = require('./config/db')

const productRoutes = require('./routes/productRoutes')
const salesRoutes = require('./routes/salesRoutes')
const stockStatusRoutes = require('./routes/stockStatusRoutes')
const userRoutes = require('./routes/userRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')

dotenv.config()

const app = express()

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(session({
    secret: process.env.JWT_SECRET || 'fallback-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24
    }
}))

connectDB()

app.get('/', (req, res) => {
    res.send('DAB Enterprise Sales Management System API Running')
})

app.use('/api/product', productRoutes)
app.use('/api/sales', salesRoutes)
app.use('/api/stockStatus', stockStatusRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/user', userRoutes)

app.use((req, res) => {
    res.status(404).json({
        message: 'Route Not found!'
    })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
