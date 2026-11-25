import express from 'express';
import { getOrders, getOrderById, createOrder, updateOrderStatus } from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.get('/', protect, getOrders);
router.get('/:id', protect, getOrderById);
router.post('/', protect, createOrder);
router.put('/:id/status', protect, authorize('agent', 'admin'), updateOrderStatus);

export default router;
