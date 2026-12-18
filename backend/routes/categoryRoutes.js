import express from 'express';
import { createCategory, getAllCategories, deleteCategory } from '../controllers/categoryController.js';

const router = express.Router();

router.post('/add', createCategory);
router.get('/', getAllCategories);
router.delete('/delete/:id', deleteCategory);

export default router;
