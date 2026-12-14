import express from 'express'
import { requestOtp, verifyOtp, currentUser } from '../controllers/userController.js'
import auth from '../middleware/auth.js'

const router = express.Router()
router.post('/otp/request', requestOtp)
router.post('/otp/verify', verifyOtp)
router.get('/me', auth, currentUser)
export default router
