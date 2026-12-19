import express from 'express';
import {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  deleteOrder
} from '../controllers/orderController.js';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';
import Order from '../models/order.js';

const router = express.Router();

// কাস্টমার রাউট (লগইন টোকেন থাকতে হবে)
router.post('/place-order', verifyToken, placeOrder);
router.get('/user/:userId', verifyToken, getUserOrders);

// ফোন নম্বর দিয়ে অর্ডার ট্র্যাক করার পাবলিক রাউট (প্রোডাক্টের নামসহ)
router.get('/track/:phone', async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [
        { 'address.phone': req.params.phone },
        { 'customerInfo.phone': req.params.phone }
      ]
    })
      .populate({ path: 'items.product', select: 'name price', strictPopulate: false })
      .populate({ path: 'products.product', select: 'name price', strictPopulate: false })
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'অর্ডার খুঁজে পাওয়া যায়নি', error: error.message });
  }
});

// অ্যাডমিন রাউট (শুধুমাত্র অ্যাডমিন টোকেন থাকলে কাজ করবে)
router.get('/all', verifyToken, isAdmin, getAllOrders);
router.put('/status/:id', verifyToken, isAdmin, updateOrderStatus);
router.delete('/delete/:id', verifyToken, isAdmin, deleteOrder);

export default router;
