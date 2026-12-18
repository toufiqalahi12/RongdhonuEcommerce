import { useParams, Link } from "react-router";

export default function OrderSuccess() {
  const { orderId } = useParams();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-white px-4 text-center">
      {/* সবুজ রঙের হেডিং */}
      <h1 className="text-2xl md:text-3xl font-bold text-green-600 mb-3">
        Order Placed Successfully
      </h1>

      {/* অর্ডার আইডি */}
      <p className="text-sm text-gray-800 mb-6">
        Your Order ID: <span className="font-bold">{orderId}</span>
      </p>

      {/* নীল রঙের Continue Shopping বাটন */}
      <Link
        to="/"
        className="bg-blue-600 text-white px-6 py-2.5 rounded text-sm font-semibold hover:bg-blue-700 transition"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
