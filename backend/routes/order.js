import express from 'express';
import {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  deleteOrder
} from '../controllers/orderController.js';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// কাস্টমার রাউট (লগইন টোকেন থাকতে হবে)
router.post('/place-order', verifyToken, placeOrder);
router.get('/user/:userId', verifyToken, getUserOrders);

// অ্যাডমিন রাউট (শুধুমাত্র অ্যাডমিন টোকেন থাকলে কাজ করবে)
router.get('/all', verifyToken, isAdmin, getAllOrders);
router.put('/status/:id', verifyToken, isAdmin, updateOrderStatus);
router.delete('/delete/:id', verifyToken, isAdmin, deleteOrder);

export default router;
