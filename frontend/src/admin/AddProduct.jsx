import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function AddProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    extraImages: "", // কমা দিয়ে Front, Back, Side ছবির লিংক
    colors: "",      // কমা দিয়ে কালারের নাম (যেমন: Blue, Black, Red)
    stock: ""
  });

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // কমা দিয়ে লেখা ছবি ও কালারগুলোকে অ্যারেতে রূপান্তর করা
      const imagesArray = [
        formData.image,
        ...formData.extraImages.split(",").map((url) => url.trim()).filter(Boolean)
      ];
      const colorsArray = formData.colors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      await api.post("/products/add", {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        category: formData.category,
        image: formData.image,
        images: imagesArray,
        colors: colorsArray,
        stock: Number(formData.stock)
      });

      alert("✅ প্রোডাক্ট সফলভাবে যোগ হয়েছে!");
      navigate("/admin");
    } catch (error) {
      alert("❌ প্রোডাক্ট যোগ করতে সমস্যা হয়েছে!");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-xl shadow border">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New Product</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" placeholder="Product Name" value={formData.name} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
        <textarea name="description" placeholder="Product Description" value={formData.description} onChange={handleChange} rows="3" className="w-full border px-3 py-2 rounded" />
        
        <div className="grid grid-cols-2 gap-3">
          <input type="number" name="price" placeholder="Price (৳)" value={formData.price} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
          <input type="number" name="stock" placeholder="Stock Quantity" value={formData.stock} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
        </div>

        <select name="category" value={formData.category} onChange={handleChange} required className="w-full border px-3 py-2 rounded bg-white">
          <option value="">-- Select Category --</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.name}>{cat.name}</option>
          ))}
        </select>

        <input type="text" name="image" placeholder="Main Image URL (Front Part)" value={formData.image} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
        
        <input type="text" name="extraImages" placeholder="Extra Images URL (Back, Side — কমা দিয়ে আলাদা করুন)" value={formData.extraImages} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        
        <input type="text" name="colors" placeholder="Available Colors (যেমন: Blue, Black, Pink, White)" value={formData.colors} onChange={handleChange} className="w-full border px-3 py-2 rounded" />

        <button type="submit" className="w-full bg-[#f85606] text-white py-2.5 rounded font-bold hover:bg-[#d94802] cursor-pointer">
          + Add Product
        </button>
      </form>
    </div>
  );
}


        //OLD CODE----

// import { useEffect, useState } from "react";
// import api from "../api/axios";
// import { useNavigate } from "react-router";

// export default function AddProduct() {
//   const navigate = useNavigate();
//   const [categories, setCategories] = useState([]);
//   const [formData, setFormData] = useState({
//     name: "",
//     description: "",
//     price: "",
//     category: "",
//     image: "",
//     stock: ""
//   });

//   useEffect(() => {
//     api.get("/categories").then((res) => setCategories(res.data));
//   }, []);

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await api.post("/products/add", {
//         ...formData,
//         price: Number(formData.price),
//         stock: Number(formData.stock)
//       });
//       alert("✅ প্রোডাক্ট সফলভাবে যোগ হয়েছে!");
//       navigate("/admin");
//     } catch (error) {
//       alert("❌ প্রোডাক্ট যোগ করতে সমস্যা হয়েছে!");
//     }
//   };

//   return (
//     <div className="max-w-lg mx-auto mt-10 p-6 bg-white rounded-lg shadow border">
//       <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input type="text" name="name" placeholder="Product Name" value={formData.name} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
//         <input type="text" name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
//         <input type="number" name="price" placeholder="Price" value={formData.price} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
        
//         {/* ডাইনামিক ক্যাটাগরি সিলেক্ট বক্স */}
//         <select name="category" value={formData.category} onChange={handleChange} required className="w-full border px-3 py-2 rounded bg-white">
//           <option value="">-- Select Category --</option>
//           {categories.map((cat) => (
//             <option key={cat._id} value={cat.name}>{cat.name}</option>
//           ))}
//         </select>

//         <input type="text" name="image" placeholder="Image URL" value={formData.image} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
//         <input type="number" name="stock" placeholder="Stock Quantity" value={formData.stock} onChange={handleChange} required className="w-full border px-3 py-2 rounded" />
        
//         <button type="submit" className="w-full bg-[#f85606] text-white py-2.5 rounded font-bold hover:bg-[#d94802] cursor-pointer">
//           Add Product
//         </button>
//       </form>
//     </div>
//   );
// }
