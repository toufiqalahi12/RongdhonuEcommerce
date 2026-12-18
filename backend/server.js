import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
// import rateLimit from 'express-rate-limit';
import compression from 'compression';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/Cart.js';
import addressRoutes from './routes/address.js';
import orderRoutes from './routes/order.js';
import categoryRoutes from './routes/categoryRoutes.js';

dotenv.config();
const app = express();

// ১. সিকিউরিটি হেডার (XSS ও ক্লিকজ্যাকিং ঠেকাতে)
app.use(helmet());

// ২. ডাটা কম্প্রেশন (রেসপন্স সাইজ ৭০% কমিয়ে দ্রুত লোড করবে)
app.use(compression());

// ৩. CORS সুরক্ষা (লোকাল এবং আপনার ভবিষ্যতের লাইভ ডোমেইন)
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL // ডিপ্লয় করার পর এখানে আপনার আসল ডোমেইন বসবে
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// ৪. বট ও DDoS অ্যাটাক ঠেকাতে Rate Limiter (প্রতি ১৫ মিনিটে সর্বোচ্চ ৫০০ রিকোয়েস্ট)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { message: 'Too many requests, please try again later.' }
});
app.use('/api', limiter);

// ৫. মেমোরি ক্র্যাশ ঠেকাতে বডি সাইজ লিমিট
app.use(express.json({ limit: '50kb' }));

// সব API রাউটস
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);

app.get('/', (req, res) => {
  res.send('Nice Product Production API is running...');
});

// ৬. গ্লোবাল এরর হ্যান্ডলার (যাতে কোনো অপ্রত্যাশিত এররে সার্ভার ক্র্যাশ না করে)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

// ৭. আগে ডাটাবেস কানেক্ট হবে, তারপর সার্ভার চালু হবে
const PORT = process.env.PORT || 5001;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Production Server running on port ${PORT}`);
  });
}).catch((err) => {
  console.error('Database connection failed:', err);
  process.exit(1);
});
