import express from 'express';
import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from '../controllers/productController.js';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// পাবলিক রাউট (সব কাস্টমার দেখতে পারবে)
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// সুরক্ষিত অ্যাডমিন রাউট (শুধুমাত্র অ্যাডমিন টোকেন থাকলে কাজ করবে)
router.post('/add', verifyToken, isAdmin, createProduct);
router.put('/update/:id', verifyToken, isAdmin, updateProduct);
router.delete('/delete/:id', verifyToken, isAdmin, deleteProduct);

export default router;
