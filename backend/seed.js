const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
const User = require('./models/userModel')

dotenv.config()

const seedUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/DAB')
        console.log('MongoDB Connected')

        const existingUser = await User.findOne({ username: 'admin' })
        if (existingUser) {
            console.log('Admin user already exists')
            process.exit(0)
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash('Admin@123', salt)

        await User.create({
            username: 'admin',
            password: hashedPassword
        })

        console.log('Admin user created successfully!')
        console.log('Username: admin')
        console.log('Password: Admin@123')

        process.exit(0)
    } catch (error) {
        console.error('Seed failed:', error.message)
        process.exit(1)
    }
}

seedUser()
