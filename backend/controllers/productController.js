import Product from '../models/product.js';

// ১. সব প্রোডাক্ট দেখা (সার্ভার-সাইড পেজিনেশন ও ফিল্টারিংসহ)
export const getAllProducts = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let filter = {};
    if (req.query.keyword) {
      filter.name = { $regex: req.query.keyword, $options: 'i' };
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    let sortOption = { createdAt: -1 };
    if (req.query.sort === 'price_asc') sortOption = { price: 1 };
    if (req.query.sort === 'price_desc') sortOption = { price: -1 };

    if (req.query.page) {
      const totalProducts = await Product.countDocuments(filter);
      const products = await Product.find(filter).sort(sortOption).skip(skip).limit(limit);
      return res.json({
        products,
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
      });
    }

    const products = await Product.find(filter).sort(sortOption);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'প্রোডাক্ট লোড করতে সমস্যা হয়েছে', error: error.message });
  }
};

// ২. একটি নির্দিষ্ট প্রোডাক্ট দেখা
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'প্রোডাক্টটি পাওয়া যায়নি!' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'সার্ভার এরর', error: error.message });
  }
};

// ৩. নতুন প্রোডাক্ট যোগ করা (Admin)
export const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: 'প্রোডাক্ট তৈরি করা যায়নি', error: error.message });
  }
};

// ৪. প্রোডাক্ট আপডেট করা (Admin)
export const updateProduct = async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedProduct) {
      return res.status(404).json({ message: 'প্রোডাক্টটি পাওয়া যায়নি!' });
    }
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: 'আপডেট করতে সমস্যা হয়েছে', error: error.message });
  }
};

// ৫. প্রোডাক্ট ডিলিট করা (Admin)
export const deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ message: 'প্রোডাক্টটি পাওয়া যায়নি!' });
    }
    res.json({ message: 'প্রোডাক্ট সফলভাবে ডিলিট হয়েছে' });
  } catch (error) {
    res.status(500).json({ message: 'ডিলিট করতে সমস্যা হয়েছে', error: error.message });
  }
};
