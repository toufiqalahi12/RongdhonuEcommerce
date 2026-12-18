import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/product.js';

// ১. নতুন অর্ডার প্লেস করা (Over-selling প্রোটেকশনসহ)
export const placeOrder = async (req, res) => {
  try {
    const { userId, address } = req.body;

    if (!address || !address.fullName || !address.phone || !address.addressLine) {
      return res.status(400).json({ message: 'Valid delivery address is required' });
    }

    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = [];

    // প্রতিটি প্রোডাক্টের স্টক যাচাই করে অটোমেটিক স্টক কমানো (Atomic Operation)
    for (const item of cart.items) {
      if (!item.productId) continue;

      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.productId._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        return res.status(400).json({
          message: `দুঃখিত, "${item.productId.name}" পণ্যটির পর্যাপ্ত স্টক নেই!`
        });
      }

      totalAmount += item.productId.price * item.quantity;
      orderItems.push({
        productId: item.productId._id,
        quantity: item.quantity,
        price: item.productId.price
      });
    }

    // নতুন অর্ডার তৈরি
    const newOrder = await Order.create({
      userId,
      address,
      items: orderItems,
      totalAmount
    });

    // অর্ডার সফল হলে কার্ট খালি করা
    cart.items = [];
    await cart.save();

    res.status(201).json({ message: 'Order placed successfully', order: newOrder });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ২. নির্দিষ্ট ইউজারের সব অর্ডার দেখা (My Orders)
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId })
      .populate('items.productId', 'name image price')
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ৩. সব কাস্টমারের অর্ডার দেখা (Admin Panel - Pagination সহ)
export const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const orders = await Order.find()
      .populate('userId', 'name email')
      .populate('items.productId', 'name image price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ৪. অর্ডারের স্ট্যাটাস পরিবর্তন করা (Admin Panel)
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after' }
    );
    res.json({ message: 'Order status updated', order: updatedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ৫. অর্ডার ডিলিট করা (Admin Panel)
export const deleteOrder = async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
