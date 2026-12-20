import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'https://rongdhonuecommerce.onrender.com',
});

// প্রতিটি API রিকোয়েস্টের সাথে অটোমেটিক JWT Token যুক্ত করার ইন্টারসেপ্টর
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
