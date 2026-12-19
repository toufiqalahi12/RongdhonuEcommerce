import { createBrowserRouter, Outlet, RouterProvider, Navigate } from "react-router";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetails from "./pages/ProductDetails";
import CategoryPage from "./pages/CategoryPage";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import AdminDashboard from "./admin/AdminDashboard";
import AddProduct from "./admin/AddProduct";
import EditProduct from "./admin/EditProduct";
import CheckoutAddress from "./pages/CheckoutAddress";
import OrderSuccess from "./pages/OrderSuccess";
import TrackOrder from "./pages/TrackOrder";

// এখানে আপনার অ্যাডমিন ইমেইলটি লিখুন
const ADMIN_EMAIL = "rabbilh865@gmail.com";

function AdminRoute({ children }) {
  const userEmail = localStorage.getItem("userEmail");
  if (userEmail !== ADMIN_EMAIL) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f5f5f5]">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> },
      { path: "/product/:id", element: <ProductDetails /> },
      { path: "/category/:categoryName", element: <CategoryPage /> },
      { path: "/cart", element: <Cart /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/my-orders", element: <MyOrders /> },
      { path: "/checkout-address", element: <CheckoutAddress /> },
      { path: "/order-success/:orderId", element: <OrderSuccess /> },
      { path: "/track-order", element: <TrackOrder /> },
    
      // Admin Routes
      { path: "/admin", element: <AdminRoute><AdminDashboard /></AdminRoute> },
      { path: "/admin/products", element: <AdminRoute><AdminDashboard /></AdminRoute> },
      { path: "/admin/products/add", element: <AdminRoute><AddProduct /></AdminRoute> },
      { path: "/admin/products/edit/:id", element: <AdminRoute><EditProduct /></AdminRoute> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
