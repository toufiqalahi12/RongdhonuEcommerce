import { useState } from "react";
import { useNavigate } from "react-router";
import api from "../api/axios";

export default function CheckoutAddress() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/address/add", {
        userId,
        ...form
      });
      navigate("/checkout");
    } catch (error) {
      console.error("Error saving address:", error);
      alert("❌ Failed to save address");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 px-4">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Delivery Address</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={form.fullName}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 px-3.5 py-2.5 rounded bg-white text-sm focus:outline-none focus:border-blue-500"
        />

        <input
          type="text"
          name="phone"
          placeholder="phone"
          value={form.phone}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 px-3.5 py-2.5 rounded bg-white text-sm focus:outline-none focus:border-blue-500"
        />

        <input
          type="text"
          name="addressLine"
          placeholder="Address Line"
          value={form.addressLine}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 px-3.5 py-2.5 rounded bg-white text-sm focus:outline-none focus:border-blue-500"
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={form.city}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 px-3.5 py-2.5 rounded bg-white text-sm focus:outline-none focus:border-blue-500"
        />

        <input
          type="text"
          name="state"
          placeholder="State"
          value={form.state}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 px-3.5 py-2.5 rounded bg-white text-sm focus:outline-none focus:border-blue-500"
        />

        <input
          type="text"
          name="pincode"
          placeholder="Pincode"
          value={form.pincode}
          onChange={handleChange}
          required
          className="w-full border border-gray-300 px-3.5 py-2.5 rounded bg-white text-sm focus:outline-none focus:border-blue-500"
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2.5 rounded font-medium hover:bg-blue-700 cursor-pointer"
        >
          Save Address
        </button>
      </form>
    </div>
  );
}
