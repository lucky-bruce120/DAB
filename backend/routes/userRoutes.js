const express = require('express')
const router = express.Router()
const { registerUser, loginUser, logoutUser, checkSession, forgotPassword } = require('../controllers/userController')

router.post('/register', registerUser)
router.post('/login', loginUser)
router.post('/logout', logoutUser)
router.get('/session', checkSession)
router.post('/forgot-password', forgotPassword)

module.exports = router
