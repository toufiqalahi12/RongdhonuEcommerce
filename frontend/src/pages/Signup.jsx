import { useState } from "react";
import { useNavigate, Link } from "react-router";
import api from "../api/axios";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/signup", form);
      setIsError(false);
      setMsg("✅ সাইন আপ সফল হয়েছে! লগইন পেজে নিয়ে যাওয়া হচ্ছে...");
      
      // ফর্ম খালি করে ১.৫ সেকেন্ড পর অটোমেটিক লগইন পেজে পাঠিয়ে দেবে
      setForm({ name: "", email: "", password: "" });
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setIsError(true);
      setMsg(err.response?.data?.message || "An error occurred");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>
        
        {msg && (
          <div className={`mb-4 text-center text-sm font-medium ${isError ? "text-red-600" : "text-green-600"}`}>
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            type="text"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f85606]"
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f85606]"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f85606]"
            required
          />
          <button
            type="submit"
            className="w-full bg-[#f85606] text-white py-2 px-4 rounded-lg font-semibold hover:bg-[#d94802] transition cursor-pointer"
          >
            Sign Up
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link to="/login" className="text-[#f85606] font-semibold hover:underline">
            Login করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
