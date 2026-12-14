import express from 'express'
import { loginUser, registerUser, currentUser } from '../controllers/userController.js'
import auth from '../middleware/auth.js'

const router = express.Router()
router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/me', auth, currentUser)
export default router
