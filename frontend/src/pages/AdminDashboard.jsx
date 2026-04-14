import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAdminDashboard, getAllOrders, getCustomers, updateOrderStatus } from '../services/api';
import toast from 'react-hot-toast';
import {
  FiPackage, FiDollarSign, FiUsers, FiCalendar,
  FiTrendingUp, FiClock, FiAlertCircle,
  FiFileText, FiRefreshCw, FiSearch, FiFilter, FiX,
  FiChevronLeft, FiChevronRight, FiMenu, FiUserPlus
} from 'react-icons/fi';

const statusOptions = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
const statusColors = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  preparing: 'bg-orange-50 text-orange-700 border-orange-200',
  ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminDashboard() {
  // Dashboard stats
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Orders list
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [customers, setCustomers] = useState([]);

  // Filters
  const [filters, setFilters] = useState({
    status: '',
    customer: '',
    date_from: '',
    date_to: '',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch dashboard stats
  const fetchStats = () => {
    setStatsLoading(true);
    getAdminDashboard()
      .then((res) => setStats(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setStatsLoading(false));
  };

  // Fetch orders with filters
  const fetchOrders = useCallback(() => {
    setOrdersLoading(true);
    const params = { page, ...appliedFilters };
    // Remove empty values
    Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });

    getAllOrders(params)
      .then((res) => {
        const data = res.data;
        if (data.results) {
          setOrders(data.results);
          setTotalCount(data.count);
          setTotalPages(Math.ceil(data.count / 20));
        } else {
          setOrders(Array.isArray(data) ? data : []);
          setTotalCount(Array.isArray(data) ? data.length : 0);
          setTotalPages(1);
        }
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setOrdersLoading(false));
  }, [page, appliedFilters]);

  // Fetch customers for dropdown
  const fetchCustomers = () => {
    getCustomers()
      .then((res) => setCustomers(res.data.results || res.data))
      .catch(() => {});
  };

  useEffect(() => { fetchStats(); fetchCustomers(); }, []);
  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const applyFilters = () => {
    setAppliedFilters({ ...filters });
    setPage(1);
  };

  const clearFilters = () => {
    const empty = { status: '', customer: '', date_from: '', date_to: '', search: '' };
    setFilters(empty);
    setAppliedFilters({});
    setPage(1);
  };

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, { status: newStatus });
      toast.success(`Order #${orderId} → ${newStatus}`);
      fetchOrders();
      fetchStats();
    } catch {
      toast.error('Failed to update order');
    } finally {
      setUpdating(null);
    }
  };

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  // Quick date shortcuts
  const setDatePreset = (preset) => {
    const today = new Date().toISOString().split('T')[0];
    const d = new Date();
    let from = today;
    if (preset === 'today') { from = today; }
    else if (preset === 'week') { d.setDate(d.getDate() - 7); from = d.toISOString().split('T')[0]; }
    else if (preset === 'month') { d.setDate(d.getDate() - 30); from = d.toISOString().split('T')[0]; }
    else if (preset === 'all') { from = ''; }
    setFilters({ ...filters, date_from: from, date_to: preset === 'all' ? '' : today });
  };

  const statCards = stats ? [
    { label: "Today's Revenue", value: `₹${Number(stats.today_revenue || 0).toLocaleString()}`, icon: FiDollarSign, bg: 'bg-emerald-50' },
    { label: "Month Revenue", value: `₹${Number(stats.month_revenue || 0).toLocaleString()}`, icon: FiTrendingUp, bg: 'bg-blue-50' },
    { label: "Today's Orders", value: stats.today_orders, icon: FiPackage, bg: 'bg-amber-50' },
    { label: "Total Orders", value: stats.total_orders, icon: FiFileText, bg: 'bg-purple-50' },
    { label: "Pending", value: stats.pending_orders, icon: FiClock, bg: 'bg-yellow-50' },
    { label: "Preparing", value: stats.preparing_orders, icon: FiAlertCircle, bg: 'bg-orange-50' },
    { label: "Upcoming Bookings", value: stats.upcoming_bookings, icon: FiCalendar, bg: 'bg-teal-50' },
    { label: "Total Customers", value: stats.total_customers, icon: FiUsers, bg: 'bg-pink-50' },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1 text-sm">Manage orders, track revenue & monitor operations</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Link to="/menu-management" className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-colors">
              <FiMenu className="w-4 h-4" /> Menu Management
            </Link>
            <Link to="/staff-management" className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-colors">
              <FiUserPlus className="w-4 h-4" /> Staff Management
            </Link>
            <button onClick={() => { fetchStats(); fetchOrders(); }} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              <FiRefreshCw className="w-4 h-4" /> Refresh
            </button>
            <a href="/admin/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 bg-dark text-white rounded-xl text-sm font-semibold hover:bg-dark-light transition-colors">
              Django Admin
            </a>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statsLoading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)
            : statCards.map((stat, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5 text-gray-600" />
                </div>
                <p className="text-2xl font-bold text-dark">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
              </div>
            ))
          }
        </div>

        {/* All Orders Section */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Section Header + Filter Toggle */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg font-semibold text-dark">All Orders</h2>
                <p className="text-xs text-gray-400 mt-0.5">{totalCount} total orders{activeFilterCount > 0 && ` (filtered)`}</p>
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                {/* Search */}
                <div className="relative flex-1 md:w-64">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    name="search"
                    placeholder="Search by name, phone, order #..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary transition-all"
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-xl text-sm font-medium transition-colors ${
                    showFilters || activeFilterCount > 0
                      ? 'bg-primary/10 border-primary/30 text-primary'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FiFilter className="w-4 h-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <div className="mt-5 p-5 bg-gray-50/80 rounded-xl border border-gray-100 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Status */}
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Status</label>
                    <select name="status" value={filters.status} onChange={handleFilterChange}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary transition-all">
                      <option value="">All Statuses</option>
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </div>

                  {/* Customer */}
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Customer</label>
                    <select name="customer" value={filters.customer} onChange={handleFilterChange}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary transition-all">
                      <option value="">All Customers</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.first_name} {c.last_name} (@{c.username})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date From */}
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Date From</label>
                    <input type="date" name="date_from" value={filters.date_from} onChange={handleFilterChange}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary transition-all" />
                  </div>

                  {/* Date To */}
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Date To</label>
                    <input type="date" name="date_to" value={filters.date_to} onChange={handleFilterChange}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary transition-all" />
                  </div>
                </div>

                {/* Quick date presets */}
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Quick:</span>
                  {[
                    { label: 'Today', key: 'today' },
                    { label: 'Last 7 days', key: 'week' },
                    { label: 'Last 30 days', key: 'month' },
                    { label: 'All time', key: 'all' },
                  ].map((preset) => (
                    <button key={preset.key} onClick={() => setDatePreset(preset.key)}
                      className="px-3 py-1 rounded-lg text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-colors">
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Apply / Clear */}
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-200">
                  <button onClick={applyFilters}
                    className="px-5 py-2 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all">
                    Apply Filters
                  </button>
                  {activeFilterCount > 0 && (
                    <button onClick={clearFilters}
                      className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-500 hover:text-red-500 transition-colors">
                      <FiX className="w-3.5 h-3.5" /> Clear All
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Orders Table */}
          {ordersLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-16 text-center">
              <FiPackage className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No orders found</p>
              <p className="text-xs text-gray-300 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50/80">
                    <tr className="text-[10px] text-gray-400 uppercase tracking-wider">
                      <th className="text-left px-5 py-3 font-semibold">Order</th>
                      <th className="text-left px-5 py-3 font-semibold">Customer</th>
                      <th className="text-left px-5 py-3 font-semibold">Items</th>
                      <th className="text-left px-5 py-3 font-semibold">Total</th>
                      <th className="text-left px-5 py-3 font-semibold">Payment</th>
                      <th className="text-left px-5 py-3 font-semibold">Status</th>
                      <th className="text-left px-5 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-dark text-sm">#{order.id}</p>
                          <p className="text-[11px] text-gray-400">{new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                          <p className="text-[10px] text-gray-300">{new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-dark">{order.user_full_name}</p>
                          <p className="text-[11px] text-gray-400">{order.phone}</p>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {order.items?.slice(0, 2).map((item) => (
                              <span key={item.id} className="text-[11px] bg-gray-100 px-2 py-0.5 rounded text-gray-500">
                                {item.menu_item_name} x{item.quantity}
                              </span>
                            ))}
                            {order.items?.length > 2 && (
                              <span className="text-[11px] text-gray-400">+{order.items.length - 2} more</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-bold text-primary">₹{order.total}</p>
                          {Number(order.discount) > 0 && (
                            <p className="text-[11px] text-emerald-600">-₹{order.discount}</p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-[11px] font-semibold text-gray-500 uppercase">{order.payment_method}</span>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={order.status}
                            disabled={updating === order.id}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer outline-none ${statusColors[order.status] || ''}`}
                          >
                            {statusOptions.map((s) => (
                              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          <Link to={`/invoice/${order.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors">
                            <FiFileText className="w-3.5 h-3.5" /> Invoice
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-gray-50">
                {orders.map((order) => (
                  <div key={order.id} className="p-5 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-dark">#{order.id}</p>
                        <p className="text-[11px] text-gray-400">{order.user_full_name}</p>
                        <p className="text-[11px] text-gray-300">{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <p className="font-bold text-primary text-lg">₹{order.total}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {order.items?.map((item) => (
                        <span key={item.id} className="text-[11px] bg-gray-100 px-2 py-0.5 rounded text-gray-500">
                          {item.menu_item_name} x{item.quantity}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <select
                        value={order.status}
                        disabled={updating === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer outline-none ${statusColors[order.status] || ''}`}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                      <Link to={`/invoice/${order.id}`} className="flex items-center gap-1 text-xs font-semibold text-primary">
                        <FiFileText className="w-3.5 h-3.5" /> Invoice
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-5 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-xs text-gray-400">
                    Page {page} of {totalPages} ({totalCount} orders)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page <= 1}
                      className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <FiChevronLeft className="w-4 h-4" />
                    </button>
                    {/* Page numbers */}
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (page <= 3) pageNum = i + 1;
                      else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                      else pageNum = page - 2 + i;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                            page === pageNum
                              ? 'bg-primary text-white shadow-sm'
                              : 'border border-gray-200 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page >= totalPages}
                      className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <FiChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
