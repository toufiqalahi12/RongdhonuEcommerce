import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import api from "../api/axios";
import CheckoutAddress from "./CheckoutAddress";

export default function Checkout() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [cart, setCart] = useState(null);

  const loadData = async () => {
    if (!userId) return;
    try {
      const cartRes = await api.get(`/cart/${userId}`);
      setCart(cartRes.data);

      const addrRes = await api.get(`/address/${userId}`);
      setAddresses(addrRes.data);
      if (addrRes.data.length > 0) {
        setSelectedAddress(addrRes.data[0]._id);
        setShowForm(false);
      } else {
        setShowForm(true);
      }
    } catch (error) {
      console.error("Error loading checkout data:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!cart) {
    return <div className="p-6 text-center text-lg">Loading...</div>;
  }

  const items = cart.items || [];
  const total = items.reduce((sum, item) => {
    if (!item.productId) return sum;
    return sum + item.productId.price * item.quantity;
  }, 0);

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      alert("Please select or add a delivery address!");
      return;
    }
    if (items.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    // সিলেক্ট করা ঠিকানার পুরো তথ্য খুঁজে বের করা
    const fullAddressObj = addresses.find((addr) => addr._id === selectedAddress);

    try {
      const res = await api.post("/orders/place-order", {
        userId,
        address: fullAddressObj
      });

      // নেভবারের কার্ট কাউন্ট 0 করার জন্য
      window.dispatchEvent(new Event("cartUpdated"));

      // পপ-আপ ছাড়াই সরাসরি Order Success পেজে নিয়ে যাবে
      const newOrderId = res.data.order._id;
      navigate(`/order-success/${newOrderId}`);
    } catch (error) {
      console.error("Order error:", error);
      alert("❌ Failed to place order: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 mt-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Checkout</h1>

      {/* Select Address সেকশন */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base font-bold text-gray-800">Select Address</h2>
          {addresses.length > 0 && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="text-sm text-blue-600 hover:underline cursor-pointer"
            >
              {showForm ? "Hide Form" : "+ Add New Address"}
            </button>
          )}
        </div>

        {/* সেভ করা ঠিকানাগুলো */}
        <div className="space-y-3">
          {addresses.map((addr) => (
            <label
              key={addr._id}
              className={`block p-4 border rounded cursor-pointer bg-white ${
                selectedAddress === addr._id ? "border-gray-400 shadow-sm" : "border-gray-300"
              }`}
            >
              <div className="flex items-start gap-2">
                <input
                  type="radio"
                  name="address"
                  checked={selectedAddress === addr._id}
                  onChange={() => setSelectedAddress(addr._id)}
                  className="mt-1"
                />
                <div className="text-sm text-gray-800">
                  <p className="font-semibold">{addr.fullName}</p>
                  <p>{addr.phone}</p>
                  <p>
                    {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </div>
              </div>
            </label>
          ))}
        </div>

        {/* নতুন ঠিকানা যোগ করার ফর্ম */}
        {showForm && (
          <div className="mt-4 bg-white p-4 border rounded">
            <CheckoutAddress onAddressAdded={loadData} />
          </div>
        )}
      </div>

      {/* Order Summary এবং সবুজ Place Order (COD) বাটন */}
      <div className="mt-6">
        <h2 className="text-base font-bold text-gray-800 mb-2">Order Summary</h2>
        <p className="text-gray-800 mb-4">
          Total Amount : <span className="font-semibold">${total}</span>
        </p>

        <button
          onClick={handlePlaceOrder}
          className="w-full bg-emerald-500 text-white py-2.5 rounded font-semibold hover:bg-emerald-600 cursor-pointer"
        >
          Place Order (COD)
        </button>
      </div>
    </div>
  );
}
