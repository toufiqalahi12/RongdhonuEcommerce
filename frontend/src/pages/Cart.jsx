import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import api from "../api/axios";

export default function Cart() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);

  const loadCart = async () => {
    if (!userId) {
      setCart({ items: [] });
      return;
    }
    try {
      const res = await api.get(`/cart/${userId}`);
      setCart(res.data);
    } catch (error) {
      console.error("Error loading cart:", error);
      setCart({ items: [] });
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const removeItem = async (productId) => {
    await api.post(`/cart/remove`, { userId, productId });
    loadCart();
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const updateQty = async (productId, quantity) => {
    if (quantity <= 0) {
      await removeItem(productId);
      return;
    }
    await api.post(`/cart/update`, { userId, productId, quantity });
    loadCart();
    window.dispatchEvent(new Event("cartUpdated"));
  };

  if (!cart) {
    return <div className="p-6 text-center text-lg">Loading...</div>;
  }

  const items = cart.items || [];
  const total = items.reduce((sum, item) => {
    if (!item.productId) return sum;
    return sum + item.productId.price * item.quantity;
  }, 0);

  return (
    <div className="max-w-4xl mx-auto p-6 mt-6">
      <h2 className="text-2xl font-bold mb-6">Your Cart</h2>

      {items.length === 0 ? (
        <div className="text-gray-500 py-8 text-center border border-gray-300 rounded">
          Your Cart is Empty
        </div>
      ) : (
        <div>
          <div className="space-y-4">
            {items.map(
              (item) =>
                item.productId && (
                  <div
                    key={item.productId._id}
                    className="flex items-center justify-between p-4 border border-gray-300 rounded bg-white"
                  >
                    {/* বাম পাশে ছবি, নাম ও একক দাম */}
                    <div className="flex items-center gap-4 w-1/3">
                      <img
                        src={item.productId.image}
                        alt={item.productId.name}
                        className="w-16 h-16 object-contain rounded"
                      />
                      <div>
                        <h3 className="text-base font-bold text-gray-900">
                          {item.productId.name}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          ${item.productId.price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* মাঝখানে - সংখ্যা + বাটন */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          updateQty(item.productId._id, item.quantity - 1)
                        }
                        className="px-2.5 py-0.5 bg-gray-200 rounded font-bold hover:bg-gray-300 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-semibold">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQty(item.productId._id, item.quantity + 1)
                        }
                        className="px-2.5 py-0.5 bg-gray-200 rounded font-bold hover:bg-gray-300 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {/* ডান পাশে সাব-টোটাল দাম */}
                    <div className="font-bold text-gray-900">
                      ${(item.productId.price * item.quantity).toFixed(2)}
                    </div>

                    {/* একদম ডানে Remove বাটন */}
                    <button
                      onClick={() => removeItem(item.productId._id)}
                      className="text-red-500 hover:underline font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ),
            )}
          </div>

          {/* ডান কোণায় Total এবং নিচে পুরো প্রস্থ জুড়ে নীল রঙের Proceed to Checkout বাটন */}
          <div className="mt-6">
            <h3 className="text-xl font-bold text-gray-900 text-right mb-4">
              Total: ${total.toFixed(2)}
            </h3>
            <button
              onClick={() => navigate("/checkout-address")}
              className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
