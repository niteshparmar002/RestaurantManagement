import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FiShoppingCart, FiUser, FiMenu, FiX, FiLogOut, FiGrid } from 'react-icons/fi';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/menu', label: 'Menu' },
    { path: '/booking', label: 'Book Table' },
    { path: '/gallery', label: 'Gallery' },
    { path: '/contact', label: 'Contact' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-500 ${
      scrolled ? 'glass shadow-lg shadow-black/5' : 'bg-white/95 backdrop-blur-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-md group-hover:shadow-primary/30 transition-shadow">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-2xl font-display font-bold text-dark">Savoria</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
                  isActive(link.path)
                    ? 'text-primary bg-primary/8'
                    : 'text-gray-600 hover:text-primary hover:bg-primary/5'
                }`}
              >
                {link.label}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors group">
              <FiShoppingCart className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors" />
              {cart.item_count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-secondary to-secondary-light text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm animate-pulse-glow">
                  {cart.item_count}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-2">
                {(user?.role === 'admin' || user?.is_superuser) && (
                  <Link to="/admin-dashboard" className="p-2 rounded-xl hover:bg-primary/10 text-gray-500 hover:text-primary transition-colors" title="Admin Dashboard">
                    <FiGrid className="w-4.5 h-4.5" />
                  </Link>
                )}
                {['head_chef', 'chef', 'admin'].includes(user?.role) && (
                  <Link to="/kitchen" className="text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-colors" title="Kitchen">
                    Kitchen
                  </Link>
                )}
                {['hall_manager', 'admin'].includes(user?.role) && (
                  <Link to="/hall-manager" className="text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors" title="Hall Manager">
                    Hall
                  </Link>
                )}
                {['admin', 'staff', 'head_chef', 'chef', 'hall_manager'].includes(user?.role) && (
                  <NotificationBell />
                )}
                <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors group">
                  <div className="w-7 h-7 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                    <FiUser className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary">{user?.first_name || user?.username}</span>
                </Link>
                <button onClick={logout} className="p-2 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                  <FiLogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:inline-flex bg-gradient-to-r from-primary to-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 btn-glow"
              >
                Login
              </Link>
            )}

            <button className="md:hidden p-2 rounded-xl hover:bg-gray-100" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden glass border-t border-gray-100 animate-slide-in">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.path) ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-gray-100 pt-2 mt-2">
              {isAuthenticated ? (
                <>
                  {(user?.role === 'admin' || user?.is_superuser) && (
                    <Link to="/admin-dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm font-semibold text-primary rounded-xl hover:bg-primary/5">
                      Admin Dashboard
                    </Link>
                  )}
                  {(user?.role === 'admin' || user?.is_superuser) && (
                    <Link to="/staff-management" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 rounded-xl hover:bg-gray-50">
                      Staff Management
                    </Link>
                  )}
                  {(user?.role === 'admin' || user?.is_superuser) && (
                    <Link to="/menu-management" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 rounded-xl hover:bg-gray-50">
                      Menu Management
                    </Link>
                  )}
                  {['head_chef', 'chef', 'admin'].includes(user?.role) && (
                    <Link to="/kitchen" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-orange-600 rounded-xl hover:bg-orange-50">
                      Kitchen Display
                    </Link>
                  )}
                  {['hall_manager', 'admin'].includes(user?.role) && (
                    <Link to="/hall-manager" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-blue-600 rounded-xl hover:bg-blue-50">
                      Hall Manager
                    </Link>
                  )}
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 rounded-xl hover:bg-gray-50">
                    Profile
                  </Link>
                  <Link to="/orders" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 rounded-xl hover:bg-gray-50">
                    My Orders
                  </Link>
                  <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 rounded-xl hover:bg-gray-50">
                    My Bookings
                  </Link>
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="block w-full text-left px-4 py-2.5 text-sm text-red-500 rounded-xl hover:bg-red-50">
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-sm text-primary font-semibold rounded-xl hover:bg-primary/5">
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
