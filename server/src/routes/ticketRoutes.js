import express from 'express';
import { getTickets, getTicketById, createTicket, updateTicketStatus, addTicketMessage } from '../controllers/ticketController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.get('/', protect, getTickets);
router.get('/:id', protect, getTicketById);
router.post('/', protect, createTicket);
router.put('/:id/status', protect, authorize('agent', 'admin'), updateTicketStatus);
router.post('/:id/messages', protect, addTicketMessage);

export default router;
