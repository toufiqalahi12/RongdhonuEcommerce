import { useEffect, useState } from "react";
import { Link } from "react-router";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../api/axios";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState({
    todaySales: 0,
    todayOrders: 0,
    lowStockProducts: [],
  });

  const [catName, setCatName] = useState("");
  const [catImage, setCatImage] = useState("");

  const loadData = async () => {
    try {
      const prodRes = await api.get("/products");
      setProducts(
        Array.isArray(prodRes.data) ? prodRes.data : prodRes.data.products || []
      );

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
    doc.text(
      `Address: ${order.address?.addressLine || ""}, ${order.address?.city || ""}`,
      14,
      62
    );

    const items = order.items || order.orderItems || [];
    const tableColumn = ["Product Name", "Qty", "Price (BDT)", "Total (BDT)"];
    const tableRows = items.map((item) => [
      item.name || item.productId?.name || "Product",
      item.quantity || item.qty || 1,
      `${item.price || item.productId?.price || 0}`,
      `${(item.price || item.productId?.price || 0) * (item.quantity || item.qty || 1)}`,
    ]);

    autoTable(doc, {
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
      alert(
        "❌ " +
          (error.response?.data?.message || "ক্যাটাগরি যোগ করতে সমস্যা হয়েছে!")
      );
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("এই ক্যাটাগরিটি ডিলিট করতে চান?")) return;
    await api.delete(`/categories/delete/${id}`);
    loadData();
  };

  const totalRevenue = orders.reduce(
    (sum, ord) => sum + (ord.totalAmount || 0),
    0
  );

  return (
    <div className="max-w-7xl mx-auto p-6 mt-4">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {/* টপ সামারি কার্ডস */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-orange-200">
          <p className="text-sm text-gray-500">Today's Sales</p>
          <h3 className="text-2xl font-extrabold text-[#f85606] mt-1">
            ৳ {analytics.todaySales}
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {analytics.todayOrders} orders today
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <h3 className="text-2xl font-extrabold text-green-600 mt-1">
            ৳ {totalRevenue}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Orders</p>
          <h3 className="text-2xl font-extrabold text-amber-600 mt-1">
            {orders.length}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Products</p>
          <h3 className="text-2xl font-extrabold text-blue-600 mt-1">
            {products.length}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Categories</p>
          <h3 className="text-2xl font-extrabold text-purple-600 mt-1">
            {categories.length}
          </h3>
        </div>
      </div>

      {/* লো-স্টক অ্যালার্ট ব্যানার */}
      {analytics.lowStockProducts?.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-bold text-red-700 mb-2">
            Low Stock Alert ({analytics.lowStockProducts.length} items running low!)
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
          type="button"
          onClick={() => setActiveTab("products")}
          className={`px-5 py-2 rounded font-semibold cursor-pointer ${
            activeTab === "products"
              ? "bg-[#f85606] text-white"
              : "bg-white border"
          }`}
        >
          Manage Products
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("categories")}
          className={`px-5 py-2 rounded font-semibold cursor-pointer ${
            activeTab === "categories"
              ? "bg-[#f85606] text-white"
              : "bg-white border"
          }`}
        >
          Manage Categories
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2 rounded font-semibold cursor-pointer ${
            activeTab === "orders"
              ? "bg-[#f85606] text-white"
              : "bg-white border"
          }`}
        >
          Manage Orders
        </button>
      </div>

      {/* ট্যাব ১: প্রোডাক্ট ম্যানেজমেন্ট */}
      {activeTab === "products" && (
        <div className="bg-white p-6 rounded shadow border">
          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-bold">Product List</h2>
            <Link
              to="/admin/products/add"
              className="bg-green-600 text-white px-4 py-2 rounded text-sm font-semibold"
            >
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
                    <td className="p-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-12 object-contain"
                      />
                    </td>
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3 capitalize">{p.category}</td>
                    <td className="p-3">৳ {p.price}</td>
                    <td
                      className={`p-3 font-semibold ${
                        p.stock <= 5 ? "text-red-600" : ""
                      }`}
                    >
                      {p.stock}
                    </td>
                    <td className="p-3 space-x-3">
                      <Link
                        to={`/admin/products/edit/${p._id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p._id)}
                        className="text-red-600 hover:underline font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded shadow border h-fit">
            <h2 className="text-lg font-bold mb-4">Add New Category</h2>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category Name</label>
                <input
                  type="text"
                  placeholder="Phone, Laptop, Watch"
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
              <button type="submit" className="w-full bg-[#f85606] text-white py-2 rounded font-semibold cursor-pointer">
                + Save Category
              </button>
            </form>
          </div>

          <div className="md:col-span-2 bg-white p-6 rounded shadow border">
            <h2 className="text-lg font-bold mb-4">All Categories ({categories.length})</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <div key={cat._id} className="border rounded p-3 flex flex-col items-center text-center">
                  <img src={cat.image} alt={cat.name} className="w-16 h-16 object-contain mb-2" />
                  <span className="text-xs font-bold text-gray-800">{cat.name}</span>
                  <button type="button" onClick={() => deleteCategory(cat._id)} className="mt-2 text-xs text-red-600 hover:underline cursor-pointer">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="bg-white p-6 rounded shadow border space-y-4">
          <h2 className="text-lg font-bold mb-4">Customer Orders ({orders.length})</h2>
          {orders.map((order) => (
            <div key={order._id} className="border rounded p-4 flex flex-wrap gap-4 justify-between items-center">
              <div>
                <p className="font-bold">{order.address?.fullName} ({order.address?.phone})</p>
                <p className="text-sm text-gray-600">{order.address?.addressLine}, {order.address?.city}</p>
                <p className="text-sm font-bold text-[#f85606]">Total: ৳ {order.totalAmount}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadInvoice(order)}
                  className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded text-sm font-medium cursor-pointer"
                >
                  Invoice PDF
                </button>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

                       
                       