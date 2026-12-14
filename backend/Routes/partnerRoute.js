import express from 'express'
import { applyPartner, listPartners, updatePartnerStatus, removePartner } from '../controllers/partnerController.js'

const partnerRouter = express.Router()
partnerRouter.post('/apply', applyPartner)
partnerRouter.get('/list', listPartners)
partnerRouter.post('/status', updatePartnerStatus)
partnerRouter.post('/remove', removePartner)

export default partnerRouter
