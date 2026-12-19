import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Pencil, Trash2, AlertTriangle, Download, TrendingUp } from "lucide-react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import api from "../api/axios";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState({ todaySales: 0, todayOrders: 0, lowStockProducts: [] });

  const [catName, setCatName] = useState("");
  const [catImage, setCatImage] = useState("");

  const loadData = async () => {
    try {
      const prodRes = await api.get("/products");
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : prodRes.data.products || []);

      const ordRes = await api.get("/orders/all");
      setOrders(ordRes.data);

      const catRes = await api.get("/categories");
      setCategories(catRes.data);

      const statRes = await api.get("/admin/analytics");
      setAnalytics(statRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // PDF ইনভয়েস ডাউনলোড ফাংশন
  const downloadInvoice = (order) => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(248, 86, 6);
    doc.text("RONGDHONU E-COMMERCE", 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Invoice ID: #${order._id.slice(-8).toUpperCase()}`, 14, 30);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 14, 35);

    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text("Customer Details:", 14, 46);
    doc.setFontSize(10);
    doc.text(`Name: ${order.address?.fullName || "N/A"}`, 14, 52);
    doc.text(`Phone: ${order.address?.phone || "N/A"}`, 14, 57);
    doc.text(`Address: ${order.address?.addressLine || ""}, ${order.address?.city || ""}`, 14, 62);

    const items = order.items || order.orderItems || [];
    const tableColumn = ["Product Name", "Qty", "Price (BDT)", "Total (BDT)"];
    const tableRows = items.map((item) => [
      item.name || item.product?.name || "Product",
      item.quantity || item.qty || 1,
      `${item.price || item.product?.price || 0}`,
      `${(item.price || item.product?.price || 0) * (item.quantity || item.qty || 1)}`,
    ]);

    doc.autoTable({
      startY: 70,
      head: [tableColumn],
      body: tableRows,
      theme: "grid",
      headStyles: { fillColor: [248, 86, 6] },
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text(`Grand Total: ${order.totalAmount} BDT`, 140, finalY);
    doc.setFontSize(9);
    doc.text(`Order Status: ${order.status}`, 14, finalY);

    doc.save(`Rongdhonu_Invoice_${order._id.slice(-6)}.pdf`);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে প্রোডাক্টটি ডিলিট করতে চান?")) return;
    await api.delete(`/products/delete/${id}`);
    loadData();
  };

  const handleStatusChange = async (orderId, newStatus) => {
    await api.put(`/orders/status/${orderId}`, { status: newStatus });
    loadData();
  };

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

  const deleteCategory = async (id) => {
    if (!window.confirm("এই ক্যাটাগরিটি ডিলিট করতে চান?")) return;
    await api.delete(`/categories/delete/${id}`);
    loadData();
  };

  const totalRevenue = orders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto p-6 mt-4">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {/* টপ সামারি কার্ডস (আজকের বিক্রিসহ ৫টি কার্ড) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-orange-200">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">Today's Sales</p>
            <TrendingUp size={18} className="text-[#f85606]" />
          </div>
          <h3 className="text-2xl font-extrabold text-[#f85606] mt-1">৳ {analytics.todaySales}</h3>
          <p className="text-xs text-gray-400 mt-1">{analytics.todayOrders} orders today</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <h3 className="text-2xl font-extrabold text-green-600 mt-1">৳ {totalRevenue}</h3>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Orders</p>
          <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{orders.length}</h3>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Products</p>
          <h3 className="text-2xl font-extrabold text-blue-600 mt-1">{products.length}</h3>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Categories</p>
          <h3 className="text-2xl font-extrabold text-purple-600 mt-1">{categories.length}</h3>
        </div>
      </div>

      {/* লো-স্টক / স্টক আউট অ্যালার্ট ব্যানার */}
      {analytics.lowStockProducts?.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-bold text-red-700 flex items-center gap-2 mb-2">
            <AlertTriangle size={18} /> Low Stock Alert ({analytics.lowStockProducts.length} items running low!)
          </h3>
          <div className="flex flex-wrap gap-2">
            {analytics.lowStockProducts.map((item) => (
              <span
                key={item._id}
                className="bg-white border border-red-200 text-xs px-3 py-1 rounded-full font-medium text-gray-800"
              >
                {item.name} —{" "}
                <strong className="text-red-600">
                  {item.stock === 0 ? "Stock Out!" : `Left: ${item.stock}`}
                </strong>
              </span>
            ))}
          </div>
        </div>
      )}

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
                    <td className={`p-3 font-semibold ${p.stock <= 5 ? "text-red-600" : ""}`}>{p.stock}</td>
                    <td className="p-3 flex items-center space-x-2 min-h-full">
                      <Link to={`/admin/products/edit/${p._id}`} className="text-blue-600 hover:underline mr-4 flex items-center gap-1">
                        <Pencil size={16} />
                        <span>Edit</span>
                      </Link>
                      <button onClick={() => deleteProduct(p._id)} className="text-red-600 hover:underline cursor-pointer flex items-center gap-1">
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
        </div>
      )}
    </div>

