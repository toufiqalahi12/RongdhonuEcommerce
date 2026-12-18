import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import api from "../api/axios";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState(null);
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const navigate = useNavigate();

  const showToast = (text, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const prodRes = await api.get(`/products?search=${search}`);
        setProducts(prodRes.data);

        // ডাটাবেস থেকে আপনার অ্যাডমিন প্যানেলে তৈরি করা ক্যাটাগরিগুলো আনা হচ্ছে
        const catRes = await api.get("/categories");
        setCategories(catRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, [search]);

  const handleAddToCart = async (productId) => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      showToast("কার্টে যোগ করতে আগে লগইন করুন!", true);
      return setTimeout(() => navigate("/login"), 1200);
    }
    try {
      await api.post("/cart/add", { userId, productId, quantity: 1 });
      window.dispatchEvent(new Event("cartUpdated"));
      showToast("✅ প্রোডাক্টটি কার্টে যোগ হয়েছে!");
    } catch (err) {
      showToast("❌ সমস্যা হয়েছে!", true);
    }
  };

  return (
    <div className="bg-[#f5f5f5] min-h-screen pb-12">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-6 py-3 rounded shadow-lg text-white font-semibold ${toast.isError ? "bg-red-600" : "bg-green-600"}`}>
          {toast.text}
        </div>
      )}

      {/* ১. হিরো ব্যানার */}
      <div className="max-w-7xl mx-auto px-4 pt-4">
        <div className="bg-gradient-to-r from-[#f85606] to-[#ff8c42] rounded shadow-sm p-8 text-white flex flex-col justify-center">
          <span className="bg-white text-[#f85606] text-xs font-extrabold px-3 py-1 rounded-full w-fit uppercase">
            Mega Flash Sale
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-3">
            সেরা গ্যাজেট ও ইলেকট্রনিক্সে বিশেষ ছাড়!
          </h1>
          <p className="text-orange-100 mt-2 text-sm max-w-lg">
            Nice Product-এ অর্ডার করুন এবং সারা বাংলাদেশে দ্রুত ক্যাশ অন ডেলিভারিতে পণ্য বুঝে নিন।
          </p>
        </div>
      </div>

      {/* ২. ডাইনামিক "Categories" সেকশন */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mt-8">
          <h2 className="text-xl font-normal text-gray-800 mb-3">Categories</h2>

          <div className="bg-white border-t border-l border-gray-200 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.name}`}
                className="border-r border-b border-gray-200 p-3 flex flex-col items-center text-center cursor-pointer hover:shadow-md transition bg-white"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-20 h-20 object-contain mb-2"
                />
                <span className="text-xs text-gray-800 leading-tight line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ৩. "Just For You" প্রোডাক্ট সেকশন */}
      <div id="just-for-you" className="max-w-7xl mx-auto px-4 mt-8">
        <h2 className="text-xl font-normal text-gray-800 mb-3">Just For You</h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded hover:shadow-lg transition flex flex-col justify-between overflow-hidden border border-transparent hover:border-gray-200"
            >
              <Link to={`/product/${product._id}`}>
                <div className="h-44 p-3 flex items-center justify-center bg-white">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="p-3 pt-1">
                  <h3 className="text-sm text-gray-800 font-medium line-clamp-2 h-10">
                    {product.name}
                  </h3>
                  <p className="text-lg font-bold text-[#f85606] mt-1">
                    ৳{product.price}
                  </p>
                </div>
              </Link>

              <div className="px-3 pb-3">
                <button
                  onClick={() => handleAddToCart(product._id)}
                  className="w-full bg-[#f85606] text-white text-xs font-bold py-2 rounded hover:bg-[#d94802] cursor-pointer"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
