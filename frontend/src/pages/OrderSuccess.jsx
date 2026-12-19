import { Link } from "react-router";
import { CheckCircle, ShoppingBag, Truck } from "lucide-react";

export default function OrderSuccess() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border p-8 text-center space-y-5">
        <div className="flex justify-center">
          <div className="bg-green-100 p-4 rounded-full">
            <CheckCircle className="text-green-600" size={48} />
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900">
          অর্ডার সফলভাবে সম্পন্ন হয়েছে!
        </h1>

        <p className="text-sm text-gray-600 leading-relaxed">
          ধন্যবাদ! আপনার অর্ডারটি আমরা গ্রহণ করেছি। খুব শীঘ্রই আমাদের প্রতিনিধি আপনার সাথে যোগাযোগ করবেন এবং পণ্যটি ডেলিভারি করা হবে।
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            to="/track-order"
            className="flex-1 bg-[#f85606] hover:bg-[#d94802] text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition"
          >
            <Truck size={18} />
            Track Order
          </Link>

          <Link
            to="/"
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
