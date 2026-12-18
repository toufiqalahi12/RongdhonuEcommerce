import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router";


export default function ProductList() {
    const [products, setProducts] = useState([]);
    const loadProducts = async () => {
        const response = await api.get("/products");
        setProducts(response.data);
    }
    const deleteProduct = async (id) => {
        try {
            await api.delete(`/products/delete/${id}`);
            alert("Product deleted successfully!");
            loadProducts(); // Refresh the product list after deletion
        } catch (err) {
            console.error("Error deleting product:", err);
        }
    }
    useEffect(() => {
        loadProducts();
    }, []);

    return (
        <div className="max-w-4xl mx-auto mt-10">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Product List</h2>
                <Link to="/admin/products/add" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                    Add Product
                </Link>
            </div>
            <table className="min-w-full bg-white border border-gray-300">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-4 py-2">Name</th>
                        <th className="border border-gray-300 px-4 py-2">Price</th>                        
                        <th className="border border-gray-300 px-4 py-2">Stock</th>
                        <th className="border border-gray-300 px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product._id} className="text-center">
                            <td className="border border-gray-300 px-4 py-2">{product.name}</td>                            
                            <td className="border border-gray-300 px-4 py-2">${product.price.toFixed(2)}</td>                            
                            <td className="border border-gray-300 px-4 py-2">{product.stock}</td>
                            <td className="border border-gray-300 px-4 py-2">
                                <Link to={`/admin/products/edit/${product._id}`} className="text-blue-500 hover:text-blue-700 mr-2">
                                    Edit
                                </Link>
                                <button
                                onClick={() =>deleteProduct(product._id)} 
                                className="text-red-500 hover:under">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
                </table>
        </div>
    )
            
}