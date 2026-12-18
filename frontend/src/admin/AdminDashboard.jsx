import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Pencil, Trash2 } from "lucide-react";
import api from "../api/axios";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);

  // নতুন ক্যাটাগরি ফর্মের স্টেট
  const [catName, setCatName] = useState("");
  const [catImage, setCatImage] = useState("");

  const loadData = async () => {
    try {
      const prodRes = await api.get("/products");
      setProducts(prodRes.data);
      const ordRes = await api.get("/orders/all");
      setOrders(ordRes.data);
      const catRes = await api.get("/categories");
      setCategories(catRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // প্রোডাক্ট ডিলিট
  const deleteProduct = async (id) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে প্রোডাক্টটি ডিলিট করতে চান?")) return;
    await api.delete(`/products/delete/${id}`);
    loadData();
  };

  // অর্ডার স্ট্যাটাস আপডেট
  const handleStatusChange = async (orderId, newStatus) => {
    await api.put(`/orders/status/${orderId}`, { status: newStatus });
    loadData();
  };

  // নতুন ক্যাটাগরি যোগ করা
  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post("/categories/add", { name: catName, image: catImage });
      alert("✅ নতুন ক্যাটাগরি যোগ হয়েছে!");
      setCatName("");
      setCatImage("");
      loadData();
    } catch (error) {
      alert("❌ " + (error.response?.data?.message || "ক্যাটাগরি যোগ করতে সমস্যা হয়েছে!"));
    }
  };

  // ক্যাটাগরি ডিলিট করা
  const deleteCategory = async (id) => {
    if (!window.confirm("এই ক্যাটাগরিটি ডিলিট করতে চান?")) return;
    await api.delete(`/categories/delete/${id}`);
    loadData();
  };

  const totalRevenue = orders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto p-6 mt-4">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {/* টপ সামারি কার্ডস */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Products</p>
          <h3 className="text-2xl font-extrabold text-blue-600 mt-1">{products.length}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Categories</p>
          <h3 className="text-2xl font-extrabold text-purple-600 mt-1">{categories.length}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Orders</p>
          <h3 className="text-2xl font-extrabold text-[#f85606] mt-1">{orders.length}</h3>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <h3 className="text-2xl font-extrabold text-green-600 mt-1">৳ {totalRevenue}</h3>
        </div>
      </div>

      {/* ট্যাব বাটনগুলো */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setActiveTab("products")}
          className={`px-5 py-2 rounded font-semibold cursor-pointer ${activeTab === "products" ? "bg-[#f85606] text-white" : "bg-white border"}`}
        >
          Manage Products
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`px-5 py-2 rounded font-semibold cursor-pointer ${activeTab === "categories" ? "bg-[#f85606] text-white" : "bg-white border"}`}
        >
          Manage Categories
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2 rounded font-semibold cursor-pointer ${activeTab === "orders" ? "bg-[#f85606] text-white" : "bg-white border"}`}
        >
          Manage Orders
        </button>
      </div>

      {/* ট্যাব ১: প্রোডাক্ট ম্যানেজমেন্ট */}
      {activeTab === "products" && (
        <div className="bg-white p-6 rounded shadow border">
          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-bold">Product List</h2>
            <Link to="/admin/products/add" className="bg-green-600 text-white px-4 py-2 rounded text-sm font-semibold">
              + Add New Product
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="p-3">Image</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-b">
                    <td className="p-3"><img src={p.image} alt={p.name} className="w-12 h-12 object-contain" /></td>
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3 capitalize">{p.category}</td>
                    <td className="p-3">৳ {p.price}</td>
                    <td className="p-3">{p.stock}</td>
                    <td className="p-3 flex items-center space-x-2 min-h-full">
                      <Link to={`/admin/products/edit/${p._id}`} className="text-blue-600 hover:underline mr-4 flex items-center">
                      <Pencil size={16} />
                      <span>Edit</span>
                      </Link>
                      <button onClick={() => deleteProduct(p._id)} className="text-red-600 hover:underline cursor-pointer flex items-center">
                        <Trash2 size={16} />
                        <span>Delete</span>
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ট্যাব ২: ক্যাটাগরি যোগ ও ম্যানেজমেন্ট */}
      {activeTab === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* বাম পাশে নতুন ক্যাটাগরি যোগ করার ফর্ম */}
          <div className="bg-white p-6 rounded shadow border h-fit">
            <h2 className="text-lg font-bold mb-4">Add New Category</h2>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category Name</label>
                <input
                  type="text"
                  placeholder="যেমন: Phone, Laptop, Watch"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                  className="w-full border px-3 py-2 rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category Image URL</label>
                <input
                  type="text"
                  placeholder="https://picsum.photos"
                  value={catImage}
                  onChange={(e) => setCatImage(e.target.value)}
                  required
                  className="w-full border px-3 py-2 rounded text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#f85606] text-white py-2 rounded font-semibold hover:bg-[#d94802] cursor-pointer"
              >
                + Save Category
              </button>
            </form>
          </div>

          {/* ডান পাশে সেভ করা ক্যাটাগরিগুলোর লিস্ট */}
          <div className="md:col-span-2 bg-white p-6 rounded shadow border">
            <h2 className="text-lg font-bold mb-4">All Categories ({categories.length})</h2>
            {categories.length === 0 ? (
              <p className="text-gray-500 text-sm">এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {categories.map((cat) => (
                  <div key={cat._id} className="border rounded p-3 flex flex-col items-center text-center relative">
                    <img src={cat.image} alt={cat.name} className="w-16 h-16 object-contain mb-2" />
                    <span className="text-xs font-bold text-gray-800">{cat.name}</span>
                    <button
                      onClick={() => deleteCategory(cat._id)}
                      className="mt-2 text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ট্যাব ৩: কাস্টমার অর্ডার ম্যানেজমেন্ট */}
      {activeTab === "orders" && (
        <div className="bg-white p-6 rounded shadow border space-y-4">
          <h2 className="text-lg font-bold mb-4">Customer Orders</h2>
          {orders.map((order) => (
            <div key={order._id} className="border rounded p-4 flex justify-between items-center">
              <div>
                <p className="font-bold">{order.address?.fullName} ({order.address?.phone})</p>
                <p className="text-sm text-gray-600">{order.address?.addressLine}, {order.address?.city}</p>
                <p className="text-sm font-bold text-[#f85606]">Total: ৳ {order.totalAmount}</p>
              </div>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                className="border px-3 py-1.5 rounded font-semibold text-sm"
              >
                <option value="Pending">Pending</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
