import { useState } from "react";
import api from "../api/axios";

export default function TrackOrder() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.get(`/orders/track/${phone}`);
      setOrders(data);
      setSearched(true);
    } catch (error) {
      alert("অর্ডার তথ্য লোড করতে সমস্যা হয়েছে");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <div className="bg-white p-6 rounded-lg shadow border">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">আপনার অর্ডার ট্র্যাক করুন</h2>
        <form onSubmit={handleTrack} className="flex gap-2">
          <input
            type="tel"
            required
            placeholder="অর্ডার করার সময় দেওয়া মোবাইল নম্বরটি লিখুন (017XXXXXXXX)"
            className="flex-1 border rounded-md p-2.5 focus:outline-[#f85606]"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button
            type="submit"
            className="bg-[#f85606] hover:bg-[#d94802] text-white px-6 py-2.5 rounded-md font-medium cursor-pointer"
          >
            খুঁজুন
          </button>
        </form>
      </div>

      {/* অর্ডারের তালিকা */}
      <div className="mt-6 space-y-4">
        {searched && orders.length === 0 && (
          <p className="text-center text-gray-500 bg-white p-6 rounded-lg shadow border">
            এই নম্বরে কোনো অর্ডার পাওয়া যায়নি।
          </p>
        )}

        {orders.map((order) => (
          <div key={order._id} className="bg-white p-5 rounded-lg shadow border-l-4 border-[#f85606]">
            <div className="flex justify-between items-center border-b pb-2 mb-3">
              <span className="text-xs text-gray-500">অর্ডার আইডি: #{order._id.slice(-6).toUpperCase()}</span>
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-orange-100 text-[#f85606]">
                {order.status}
              </span>
            </div>
            {(order.items || order.orderItems || []).map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm text-gray-700 py-1">
                <span>{item.name || item.product?.name} (x{item.quantity || item.qty})</span>
                <span>৳{(item.price || item.product?.price) * (item.quantity || item.qty)}</span>
              </div>
            ))}
            <div className="border-t mt-2 pt-2 flex justify-between font-bold text-sm">
              <span>মোট বিল:</span>
              <span className="text-[#f85606]">৳{order.totalAmount || order.totalPrice}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
