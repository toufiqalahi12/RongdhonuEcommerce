import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import {
  Star,
  Share2,
  Heart,
  MapPin,
  Truck,
  Banknote,
  RotateCcw,
  ShieldOff,
  ChevronLeft,
  ChevronRight,
  QrCode,
} from "lucide-react";
import api from "../api/axios";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState(
    "Dhaka, Dhaka North, Banani Road No. 12 - 19"
  );
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
        setSelectedImage(data.image);
      } catch (error) {
        console.error("Product load error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("কার্টে পণ্য যোগ করতে আগে লগইন করুন!");
      navigate("/login");
      return;
    }

    try {
      await api.post("/cart/add", {
        userId,
        productId: product._id,
        quantity,
      });
      alert("✅ প্রোডাক্টটি কার্টে যোগ করা হয়েছে!");
    } catch (error) {
      alert(error.response?.data?.message || "কার্টে যোগ করতে সমস্যা হয়েছে!");
    }
  };

  const handleBuyNow = () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("অর্ডার করতে আগে লগইন করুন!");
      navigate("/login");
      return;
    }
    navigate("/checkout", {
      state: {
        buyNowItem: {
          productId: product,
          quantity,
          price: product.price,
        },
      },
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-10 text-center text-gray-500 font-medium">
        Loading Product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto p-10 text-center text-red-500 font-medium">
        প্রোডাক্টটি খুঁজে পাওয়া যায়নি!
      </div>
    );
  }

  const galleryImages =
    product.images?.length > 0
      ? product.images
      : [product.image, product.image, product.image, product.image];

  const oldPrice = product.oldPrice || Math.round(product.price * 1.25);
  const discountPercent =
    product.discount || Math.round(((oldPrice - product.price) / oldPrice) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-500 mb-3 flex items-center gap-1.5">
        <Link to="/" className="text-sky-600 hover:underline">
          Home
        </Link>
        <span>&gt;</span>
        <Link
          to={`/category/${product.category}`}
          className="text-sky-600 hover:underline capitalize"
        >
          {product.category}
        </Link>
        <span>&gt;</span>
        <span className="text-gray-600 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main 3-Column Daraz Style Card */}
      <div className="bg-white rounded shadow-sm grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Column 1: Image Gallery (4 cols) */}
        <div className="lg:col-span-4 p-4 border-b lg:border-b-0 lg:border-r border-gray-100">
          <div className="w-full h-80 sm:h-96 bg-white flex items-center justify-center overflow-hidden rounded border border-gray-100">
            <img
              src={selectedImage || product.image}
              alt={product.name}
              className="max-h-full max-w-full object-contain transition duration-300 hover:scale-105"
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-1">
            <button className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer">
              <ChevronLeft size={18} />
            </button>
            <div className="flex gap-2 overflow-x-auto py-1">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onMouseEnter={() => setSelectedImage(img)}
                  onClick={() => setSelectedImage(img)}
                  className={`w-14 h-14 border-2 rounded p-0.5 flex-shrink-0 cursor-pointer ${
                    selectedImage === img ? "border-[#f85606]" : "border-gray-200"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
            <button className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Column 2: Product Details & Buttons (5 cols) */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-normal text-gray-800 leading-snug">
              {product.name}
            </h1>

            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2 text-xs">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <span className="text-sky-600 hover:underline cursor-pointer">
                  Ratings {product.numReviews || 245}
                </span>
              </div>

              <div className="flex items-center gap-3 text-gray-500">
                <button
                  onClick={() => navigator.clipboard.writeText(window.location.href)}
                  title="Share link"
                  className="hover:text-[#f85606] cursor-pointer"
                >
                  <Share2 size={18} />
                </button>
                <button
                  onClick={() => setWishlisted(!wishlisted)}
                  title="Add to Wishlist"
                  className={`cursor-pointer ${
                    wishlisted ? "text-red-500" : "hover:text-red-500"
                  }`}
                >
                  <Heart size={18} fill={wishlisted ? "currentColor" : "none"} />
                </button>
              </div>
            </div>

            <div className="mt-2 pb-3 border-b border-gray-100 text-xs text-gray-500">
              Brand:{" "}
              <span className="text-sky-600 hover:underline cursor-pointer">
                {product.brand || "No Brand"}
              </span>{" "}
              |{" "}
              <Link
                to={`/category/${product.category}`}
                className="text-sky-600 hover:underline"
              >
                More {product.category} from {product.brand || "No Brand"}
              </Link>
            </div>

            <div className="py-4 border-b border-gray-100">
              <div className="text-3xl font-medium text-[#f85606]">
                ৳ {product.price}
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs">
                <span className="text-gray-400 line-through">৳ {oldPrice}</span>
                <span className="text-gray-800 font-medium">-{discountPercent}%</span>
              </div>
            </div>

            <div className="py-3 border-b border-gray-100 space-y-2">
              <div className="text-xs text-gray-500">
                Stock Status:{" "}
                <span
                  className={
                    product.stock > 0
                      ? "text-green-600 font-semibold"
                      : "text-red-600 font-semibold"
                  }
                >
                  {product.stock > 0
                    ? `In Stock (${product.stock} items)`
                    : "Out of Stock"}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs text-gray-500 w-20">Variant</span>
                <div className="flex gap-2">
                  <div className="w-9 h-9 border-2 border-[#f85606] p-0.5 rounded">
                    <img
                      src={product.image}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="py-4 flex items-center gap-6">
              <span className="text-xs text-gray-500">Quantity</span>
              <div className="flex items-center">
                <button
                  onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold flex items-center justify-center cursor-pointer"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-medium text-gray-800">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) => (q < product.stock ? q + 1 : q))
                  }
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold flex items-center justify-center cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleBuyNow}
              className="h-11 bg-[#f85606] hover:bg-[#d94a00] text-white font-medium rounded cursor-pointer"
            >
              Buy Now
            </button>
            <button
              onClick={handleAddToCart}
              className="h-11 bg-[#f85606]/10 hover:bg-[#f85606]/20 text-[#f85606] font-medium rounded cursor-pointer"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
