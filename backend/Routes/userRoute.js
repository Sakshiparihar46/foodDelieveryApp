import express from 'express'
import { authenticate, currentUser } from '../controllers/userController.js'
import auth from '../middleware/auth.js'

const router = express.Router()
router.post('/register', authenticate('register'))
router.post('/login', authenticate('login'))
router.post('/link-phone', authenticate('link'))
router.get('/me', auth, currentUser)
export default router
