import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Booking from './pages/Booking';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import EditOrder from './pages/EditOrder';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import Invoice from './pages/Invoice';
import KitchenDisplay from './pages/KitchenDisplay';
import StaffManagement from './pages/StaffManagement';
import HallManagerDashboard from './pages/HallManagerDashboard';
import Feedback from './pages/Feedback';
import MenuManagement from './pages/MenuManagement';
import CallWaiter from './components/CallWaiter';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (user?.role !== 'admin' && !user?.is_superuser) return <Navigate to="/" />;
  return children;
}

function KitchenRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!['head_chef', 'chef', 'admin'].includes(user?.role) && !user?.is_superuser) return <Navigate to="/" />;
  return children;
}

function HallManagerRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!['hall_manager', 'admin'].includes(user?.role) && !user?.is_superuser) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:id/edit" element={<ProtectedRoute><EditOrder /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/invoice/:id" element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
          <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/staff-management" element={<AdminRoute><StaffManagement /></AdminRoute>} />
          <Route path="/menu-management" element={<AdminRoute><MenuManagement /></AdminRoute>} />
          <Route path="/kitchen" element={<KitchenRoute><KitchenDisplay /></KitchenRoute>} />
          <Route path="/hall-manager" element={<HallManagerRoute><HallManagerDashboard /></HallManagerRoute>} />
        </Routes>
      </main>
      <Footer />
      <CallWaiter />
    </div>
  );
}
