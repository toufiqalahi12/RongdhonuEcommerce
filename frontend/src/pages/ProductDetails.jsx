import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import api from "../api/axios";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);

  const [activeImage, setActiveImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState(null);

  const showToast = (text, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => {
      const found = res.data;
      if (found) {
        setProduct(found);
        setActiveImage(found.image);
        
        // শুধুমাত্র প্রোডাক্টে আসল কালার দেওয়া থাকলেই সেট হবে
        if (found.colors && found.colors.length > 0) {
          setSelectedColor(found.colors[0]);
        } else {
          setSelectedColor("");
        }

        document.title = `${found.name} - Buy Online at Nice Product`;
      }
    }).catch((err) => console.error("Error loading product:", err));
  }, [id]);

  const handleAddToCart = async (goToCart = false) => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      showToast("কার্টে যোগ করতে আগে লগইন করুন!", true);
      return setTimeout(() => navigate("/login"), 1200);
    }

    try {
      await api.post("/cart/add", {
        userId,
        productId: product._id,
        quantity
      });
      window.dispatchEvent(new Event("cartUpdated"));
      if (goToCart) {
        navigate("/cart");
      } else {
        const colorText = selectedColor ? ` (${selectedColor})` : "";
        showToast(`✅ ${quantity}টি প্রোডাক্ট${colorText} কার্টে যোগ হয়েছে!`);
      }
    } catch (err) {
      showToast("❌ সমস্যা হয়েছে!", true);
    }
  };

  if (!product) {
    return <div className="p-16 text-center text-gray-500 text-lg">Loading Product...</div>;
  }

  // একাধিক ছবি থাকলে গ্যালারি দেখাবে, নাহলে শুধু মেইন ছবি দেখাবে
  const galleryImages = product.images?.length > 1 ? product.images : [product.image];
  const availableColors = product.colors || [];

  const colorDotMap = {
    "sky blue": "bg-sky-400",
    "blue": "bg-blue-600",
    "classic black": "bg-gray-900",
    "black": "bg-black",
    "rose pink": "bg-pink-400",
    "pink": "bg-pink-500",
    "red": "bg-red-600",
    "green": "bg-green-600",
    "white": "bg-white border border-gray-400",
    "transparent": "bg-gradient-to-tr from-blue-100 to-white border border-gray-300"
  };

  return (
    <div className="bg-[#f5f5f5] min-h-screen py-6 px-4">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-6 py-3 rounded-lg shadow-xl text-white font-semibold ${
            toast.isError ? "bg-red-600" : "bg-green-600"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        {/* ব্রেডক্রাম্ব */}
        <div className="text-xs text-gray-500 mb-4 flex items-center gap-2">
          <Link to="/" className="hover:text-[#f85606]">Home</Link>
          <span>›</span>
          <Link to={`/category/${product.category}`} className="hover:text-[#f85606] capitalize">
            {product.category}
          </Link>
          <span>›</span>
          <span className="text-gray-800 font-medium">{product.name}</span>
        </div>

        {/* মেইন প্রোডাক্ট কার্ড (১২ কলামের গ্রিড) */}
        <div className="bg-white rounded-xl shadow-sm p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* ১. বাম কলাম: ছবি ও থাম্বনেইল গ্যালারি (৫ কলাম) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full h-80 sm:h-96 border border-gray-200 rounded-xl flex items-center justify-center p-4 bg-white overflow-hidden group">
              <img
                src={activeImage}
                alt={product.name}
                className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-3 mt-4 justify-center">
                {galleryImages.map((imgUrl, index) => {
                  const labels = ["Front View", "Back View", "Side View", "Detail"];
                  return (
                    <button
                      key={index}
                      onClick={() => setActiveImage(imgUrl)}
                      className={`flex flex-col items-center p-1.5 rounded-lg border-2 transition cursor-pointer ${
                        activeImage === imgUrl
                          ? "border-[#f85606] bg-orange-50"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <img src={imgUrl} alt="thumb" className="w-14 h-14 object-contain rounded" />
                      <span className="text-[10px] text-gray-600 mt-1 font-medium">
                        {labels[index] || `View ${index + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ২. মাঝের কলাম: প্রোডাক্ট তথ্য, কালার, কোয়ান্টিটি ও বাটন (৪ কলাম) */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#f85606] bg-orange-50 px-2.5 py-1 rounded">
                {product.category}
              </span>
              <h1 className="text-2xl font-bold text-gray-900 mt-2 capitalize leading-snug">
                {product.name}
              </h1>

              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                <span className="text-amber-400 text-sm">★★★★★</span>
                <span>(4.9 Rating)</span>
                <span>|</span>
                <span className="text-green-600 font-semibold">In Stock ({product.stock})</span>
              </div>

              <hr className="my-4 border-gray-200" />

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[#f85606]">৳ {product.price}</span>
                <span className="text-sm text-gray-400 line-through">
                  ৳ {Math.round(product.price * 1.2)}
                </span>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                  -20% OFF
                </span>
              </div>

              {/* শুধুমাত্র প্রোডাক্টে কালার থাকলে তবেই দেখাবে */}
              {availableColors.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-bold text-gray-700 uppercase mb-2">
                    Color Family: <span className="text-[#f85606] capitalize">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {availableColors.map((color) => {
                      const dotClass = colorDotMap[color.toLowerCase()] || "bg-gray-400";
                      return (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                            selectedColor === color
                              ? "border-[#f85606] bg-orange-50 text-[#f85606] shadow-sm"
                              : "border-gray-300 text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded-full ${dotClass}`}></span>
                          <span>{color}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* কোয়ান্টিটি */}
              <div className="mt-5">
                <p className="text-xs font-bold text-gray-700 uppercase mb-2">Quantity:</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(quantity > 1 ? quantity - 1 : 1)}
                    className="w-8 h-8 rounded bg-gray-100 hover:bg-gray-200 font-bold text-lg flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-bold text-base w-6 text-center">{quantity}</span>
                  <button
                    onClick={() =>
                      setQuantity(quantity < product.stock ? quantity + 1 : product.stock)
                    }
                    className="w-8 h-8 rounded bg-gray-100 hover:bg-gray-200 font-bold text-lg flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* বাটনগুলো */}
            <div className="mt-8 flex gap-3">
              <button
                onClick={() => handleAddToCart(true)}
                className="flex-1 bg-[#2abbe8] text-white font-bold py-3 rounded-lg hover:bg-[#209ec5] transition shadow-sm cursor-pointer"
              >
                Buy Now
              </button>
              <button
                onClick={() => handleAddToCart(false)}
                className="flex-1 bg-[#f85606] text-white font-bold py-3 rounded-lg hover:bg-[#d94802] transition shadow-sm cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>

          {/* ৩. ডান কলাম: ডেলিভারি অপশন ও ওয়ারেন্টি (৩ কলাম) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="border border-gray-200 rounded-xl p-4">
              <h2 className="font-bold text-gray-800 mb-3">Delivery Options</h2>
              <p className="text-sm text-gray-600">Fast and reliable delivery available.</p>
            </div>

            <div className="border border-gray-200 rounded-xl p-4">
              <h2 className="font-bold text-gray-800 mb-3">Warranty</h2>
              <p className="text-sm text-gray-600">Warranty details are available with the product.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
