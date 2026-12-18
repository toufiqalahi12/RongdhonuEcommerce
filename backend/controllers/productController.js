import mongoose from 'mongoose';
import Product from '../models/product.js';

// ১. নতুন প্রোডাক্ট তৈরি (শুধু Admin)
export const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({
            message: 'Product created successfully',
            product,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ২. সব প্রোডাক্ট লোড করা (High-Scale Pagination + .lean() অপ্টিমাইজেশন)
export const getAllProducts = async (req, res) => {
    try {
        const { search, category, page = 1, limit = 50 } = req.query;
        let query = {};

        // নাম দিয়ে সার্চ করলে
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        // নির্দিষ্ট ক্যাটাগরি দিয়ে ফিল্টার করলে
        if (category) {
            query.category = { $regex: new RegExp(`^${category}$`, 'i') };
        }

        const skip = (Number(page) - 1) * Number(limit);

        // .lean() ব্যবহার করলে সাধারণ JS অবজেক্ট দেয়, যা সার্ভারকে ৩ গুণ ফাস্ট করে
        const products = await Product.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean();

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ৩. ID অথবা SEO Slug দিয়ে সিঙ্গেল প্রোডাক্ট লোড করা
export const getProductById = async (req, res) => {
    try {
        const param = req.params.id;
        let product;

        // যদি Valid MongoDB ID হয় তবে ID দিয়ে খুঁজবে, নাহলে SEO Slug দিয়ে খুঁজবে
        if (mongoose.Types.ObjectId.isValid(param)) {
            product = await Product.findById(param).lean();
        } else {
            product = await Product.findOne({ slug: param }).lean();
        }

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ৪. প্রোডাক্ট আপডেট করা (শুধু Admin)
export const updateProduct = async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: 'after' }
        );
        res.json({
            message: 'Product updated successfully',
            updated,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ৫. প্রোডাক্ট ডিলিট করা (শুধু Admin)
export const deleteProduct = async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
