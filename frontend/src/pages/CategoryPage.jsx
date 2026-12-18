import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import api from "../api/axios";

export default function CategoryPage() {
  const { categoryName } = useParams();
  const [products, setProducts] = useState([]);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const showToast = (text, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const loadCategoryProducts = async () => {
      try {
        const res = await api.get(`/products?category=${categoryName}`);
        setProducts(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    loadCategoryProducts();
  }, [categoryName]);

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
    <div className="bg-[#f5f5f5] min-h-screen py-8 px-4">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-6 py-3 rounded shadow-lg text-white font-semibold ${toast.isError ? "bg-red-600" : "bg-green-600"}`}>
          {toast.text}
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* ব্রেডক্রাম্ব ও টাইটেল */}
        <div className="mb-6 flex items-center justify-between bg-white p-4 rounded shadow-sm">
          <div>
            <p className="text-xs text-gray-500">
              <Link to="/" className="hover:text-[#f85606]">Home</Link> &gt; Category &gt; <span className="capitalize font-semibold">{categoryName}</span>
            </p>
            <h1 className="text-2xl font-bold text-gray-800 capitalize mt-1">
              {categoryName} Products ({products.length})
            </h1>
          </div>
          <Link to="/" className="text-sm bg-gray-100 px-4 py-2 rounded hover:bg-gray-200 font-medium">
            ← Back to Home
          </Link>
        </div>

        {/* ওই ক্যাটাগরির প্রোডাক্ট লিস্ট */}
        {products.length === 0 ? (
          <div className="bg-white p-12 text-center rounded shadow-sm text-gray-500">
            এই ক্যাটাগরিতে এখনো কোনো প্রোডাক্ট যুক্ত করা হয়নি।
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
