import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import api from "../api/axios";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: ""
  });
  const [loading, setLoading] = useState(true);

  // ডাটাবেস থেকে নির্দিষ্ট প্রোডাক্টের পুরনো তথ্য আনা
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get("/products");
        const foundProduct = res.data.find((item) => item._id === id);
        if (foundProduct) {
          setFormData({
            name: foundProduct.name || "",
            description: foundProduct.description || "",
            price: foundProduct.price || "",
            category: foundProduct.category || "",
            image: foundProduct.image || "",
            stock: foundProduct.stock || ""
          });
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching product:", error);
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // আপডেট সাবমিট করা
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/products/update/${id}`, {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock)
      });
      alert("✅ প্রোডাক্ট সফলভাবে আপডেট হয়েছে!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Error updating product:", error);
      alert("❌ আপডেট করতে সমস্যা হয়েছে: " + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>লোড হচ্ছে...</p>;
  }

  return (
    <div style={{ maxWidth: "500px", margin: "40px auto", padding: "25px", backgroundColor: "#fff", boxShadow: "0 2px 10px rgba(0,0,0,0.1)", borderRadius: "8px" }}>
      <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}>Edit Product</h2>
      
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input 
          type="text" name="name" placeholder="Product Name" 
          value={formData.name} onChange={handleChange} required 
          style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }} 
        />
        <input 
          type="text" name="description" placeholder="Description" 
          value={formData.description} onChange={handleChange} 
          style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }} 
        />
        <input 
          type="number" name="price" placeholder="Price" 
          value={formData.price} onChange={handleChange} required 
          style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }} 
        />
        <input 
          type="text" name="category" placeholder="Category" 
          value={formData.category} onChange={handleChange} required 
          style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }} 
        />
        <input 
          type="text" name="image" placeholder="Image URL" 
          value={formData.image} onChange={handleChange} required 
          style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }} 
        />
        <input 
          type="number" name="stock" placeholder="Stock Quantity" 
          value={formData.stock} onChange={handleChange} required 
          style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "5px" }} 
        />
        
        <button 
          type="submit" 
          style={{ padding: "12px", backgroundColor: "#16a34a", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "16px", fontWeight: "bold" }}>
          Update Product
        </button>
      </form>
    </div>
  );
}



// import { useEffect, useState } from "react";
// import api from "../api/axios";
// import { useNavigate, useParams } from "react-router";

// export default function EditProduct() {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const [form, setForm] = useState({
//         name: "",
//         description: "",
//         price: "",
//         category: "",
//         image: null,
//         stock: "",
//     });
//     const allowedFields = ["name", "description", "price", "category", "image", "stock"];
//     const loadProduct = async () => {
//         const res = await api.get(`/products/`);
//         const product = res.data.find((p) => p._id === parseInt(id));        
//             setForm(product);        
//     }
//     useEffect(() => {
//         loadProduct();
//     }, []);
//     const handleChange = (e) => {        
//         setForm({
//             ...form,
//             [e.target.name]: e.target.value,
//         });
//     };
//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         await api.put(`/products/update/${id}`, form);
//         alert("Product updated successfully!");
//         navigate("/admin/products");
//     }

//         return (
//             <div className="max-w-lg mx-auto mt-10 bg-white p-6 shadow rounded">
//                 <h2 className="text-2xl font-bold mb-6">Edit Product</h2>
//                 <form onSubmit={handleSubmit} className="space-y-3">
//                     {allowedFields.map((key) => (
//                         allowedFields.includes(key) && 
//                         <input
//                             key={key}
//                             name={key}
//                             value={form[key]}
//                             onChange={handleChange}
//                             className="border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         />
//                     ))}
//                 </form>
//             </div>
//         )
// }