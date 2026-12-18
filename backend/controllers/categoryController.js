import Category from '../models/Category.js';

// ১. নতুন ক্যাটাগরি যোগ করা
export const createCategory = async (req, res) => {
  try {
    const { name, image } = req.body;
    const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existing) {
      return res.status(400).json({ message: 'এই ক্যাটাগরি আগে থেকেই আছে!' });
    }
    const category = await Category.create({ name, image });
    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ২. সব ক্যাটাগরি দেখা
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ৩. ক্যাটাগরি ডিলিট করা
export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
