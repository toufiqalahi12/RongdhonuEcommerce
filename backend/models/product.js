import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Product name is required"], 
    trim: true 
  },
  slug: { 
    type: String, 
    unique: true, 
    lowercase: true,
    index: true // গুগল SEO-ফ্রেন্ডলি URL এর জন্য (যেমন: /product/iphone-15-pro)
  },
  description: { 
    type: String,
    trim: true
  },
  price: { 
    type: Number, 
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  category: { 
    type: String, 
    required: [true, "Category is required"],
    trim: true,
    index: true // ক্যাটাগরি পেজ মিলিসেকেন্ডে লোড হওয়ার জন্য
  },
  image: { 
    type: String, 
    required: true 
  },
  images: [{ type: String }],
  colors: [{ type: String }],
  stock: { 
    type: Number, 
    default: 10,
    min: [0, "Stock cannot be negative"]
  }
}, { timestamps: true });

// ১. মিলিয়ন প্রোডাক্টের ভেতর থেকে ০.০১ সেকেন্ডে নাম ও বিবরণ সার্চ করার জন্য Text Index
productSchema.index({ name: 'text', description: 'text' });

// ২. ক্যাটাগরি এবং নতুন প্রোডাক্ট সর্টিং দ্রুত করার জন্য Compound Index
productSchema.index({ category: 1, createdAt: -1 });

// প্রোডাক্ট সেভ হওয়ার আগে অটোমেটিক SEO-ফ্রেন্ডলি Slug তৈরি করা
productSchema.pre('save', function() {
  if (this.isModified('name') || !this.slug) {
    const cleanName = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    this.slug = `${cleanName}-${Date.now().toString().slice(-4)}`;
  }
});


const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;
