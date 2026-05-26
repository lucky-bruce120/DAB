const mongoose = require('mongoose')

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/DAB'
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000
        })
        console.log('MongoDB Connected Successfully')
    } catch (error) {
        console.error('MongoDB connection failed:', error.message)
        process.exit(1)
    }
}

module.exports = connectDB
