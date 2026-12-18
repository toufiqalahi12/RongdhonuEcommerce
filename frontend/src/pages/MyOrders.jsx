import { useEffect, useState } from "react";
import api from "../api/axios";

export default function MyOrders() {
  const userId = localStorage.getItem("userId");
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!userId) return;
    api.get(`/orders/user/${userId}`)
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err));
  }, [userId]);

  return (
    <div className="max-w-4xl mx-auto p-6 mt-6">
      <h2 className="text-2xl font-bold mb-6">My Orders</h2>

      {orders.length === 0 ? (
        <p className="text-gray-500 border bg-white p-6 rounded text-center">
          আপনি এখনো কোনো অর্ডার করেননি।
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="border border-gray-300 rounded-lg p-5 bg-white shadow-sm">
              <div className="flex justify-between items-center border-b pb-3 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Order ID: {order._id}</p>
                  <p className="text-sm font-semibold">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  order.status === "Delivered" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                }`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.productId?.name || "Product"} x {item.quantity}</span>
                    <span>৳ {item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="text-right font-bold text-[#f85606]">
                Total: ৳ {order.totalAmount} (COD)
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
