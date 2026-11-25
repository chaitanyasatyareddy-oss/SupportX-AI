import express from 'express';
import { sendMessage, getConversations, getConversationById, escalateConversation } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/message', protect, sendMessage);
router.get('/conversations', protect, getConversations);
router.get('/conversation/:id', protect, getConversationById);
router.post('/escalate', protect, escalateConversation);

export default router;
