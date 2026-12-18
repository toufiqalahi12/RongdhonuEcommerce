import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../api/axios";

// আপনার অ্যাডমিন ইমেইলটি এখানে লিখুন
const ADMIN_EMAIL = "rabbilh865@gmail.com";

export default function Navbar() {
  const [cartCount, setCartCount] = useState(0);
  const [userId, setUserId] = useState(localStorage.getItem("userId"));
  const [userEmail, setUserEmail] = useState(localStorage.getItem("userEmail"));
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const loadCartCount = async (id) => {
    if (!id) return setCartCount(0);
    try {
      const res = await api.get(`/cart/${id}`);
      const total = (res.data.items || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const sync = () => {
      const id = localStorage.getItem("userId");
      const email = localStorage.getItem("userEmail");
      setUserId(id);
      setUserEmail(email);
      loadCartCount(id);
    };
    sync();
    window.addEventListener("authChange", sync);
    window.addEventListener("cartUpdated", sync);
    return () => {
      window.removeEventListener("authChange", sync);
      window.removeEventListener("cartUpdated", sync);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/?search=${searchQuery}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    setUserId(null);
    setUserEmail(null);
    setCartCount(0);
    navigate("/login");
  };

  const isAdmin = userEmail === ADMIN_EMAIL;

  return (
    <header className="bg-[#f85606] text-white sticky top-0 z-50 shadow-md w-full">
      {/* ১. স্পষ্ট ও পরিচ্ছন্ন টপ মেনুবার */}
      <div className="bg-[#d94802] text-xs font-semibold tracking-wide py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-end items-center gap-6">
          <Link to="/" className="hover:underline uppercase">HOME</Link>
          
          {isAdmin && (
            <Link 
              to="/admin" 
              className="bg-yellow-400 text-black px-3 py-1 rounded font-extrabold hover:bg-yellow-300 uppercase shadow-sm"
            >
              ADMIN PANEL
            </Link>
          )}

          {userId && (
            <Link to="/my-orders" className="hover:underline uppercase">TRACK MY ORDER</Link>
          )}
          
          {userId ? (
            <button onClick={handleLogout} className="hover:underline uppercase font-bold cursor-pointer">
              LOGOUT
            </button>
          ) : (
            <>
              <Link to="/login" className="hover:underline uppercase">LOGIN</Link>
              <Link to="/signup" className="hover:underline uppercase">SIGN UP</Link>
            </>
          )}
        </div>
      </div>

      {/* ২. মূল হেডার */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-2 text-2xl md:text-3xl font-extrabold tracking-tight shrink-0">
          <span className="bg-white text-[#f85606] px-2 py-0.5 rounded-md text-xl">🛍️</span>
          <span>Nice Product</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-2xl flex">
          <input
            type="text"
            placeholder="Search in Nice Product"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white text-gray-800 px-4 py-2.5 rounded-l-sm text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="bg-[#ffe1d2] text-[#f85606] px-5 py-2.5 rounded-r-sm font-bold hover:bg-[#ffd2bc] cursor-pointer"
          >
            🔍
          </button>
        </form>

        <Link to="/cart" className="relative text-2xl p-1 shrink-0">
          🛒
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-white text-[#f85606] text-xs font-extrabold px-1.5 py-0.5 rounded-full shadow">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
