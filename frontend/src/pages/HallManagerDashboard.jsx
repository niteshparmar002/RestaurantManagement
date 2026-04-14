import { useState, useEffect, useCallback, useRef } from 'react';
import { getBills, markBillPaid, getHelpRequests, updateHelpRequest, getNotifications, getBookings, updateBooking } from '../services/api';
import toast from 'react-hot-toast';
import { FiDollarSign, FiHelpCircle, FiBell, FiCheck, FiRefreshCw, FiClock, FiAlertCircle, FiCalendar, FiUsers, FiMapPin, FiX } from 'react-icons/fi';

export default function HallManagerDashboard() {
  const [tab, setTab] = useState('bookings');
  const [bills, setBills] = useState([]);
  const [helpRequests, setHelpRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const intervalRef = useRef(null);

  const fetchData = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      getBills({ payment_status: 'pending' }).catch(() => ({ data: { results: [] } })),
      getHelpRequests({ status: 'pending' }).catch(() => ({ data: { results: [] } })),
      getNotifications().catch(() => ({ data: { results: [] } })),
      getBookings().catch(() => ({ data: { results: [] } })),
    ]).then(([billsRes, helpRes, notifRes, bookingsRes]) => {
      setBills(billsRes.data.results || billsRes.data || []);
      setHelpRequests(helpRes.data.results || helpRes.data || []);
      setNotifications(notifRes.data.results || notifRes.data || []);
      setBookings(bookingsRes.data.results || bookingsRes.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(true); }, [fetchData]);
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => fetchData(false), 30000);
    return () => clearInterval(intervalRef.current);
  }, [fetchData]);

  const handleMarkPaid = async (billId) => {
    try {
      await markBillPaid(billId);
      toast.success('Bill marked as paid');
      fetchData();
    } catch {
      toast.error('Failed to update bill');
    }
  };

  const handleHelpStatus = async (id, status) => {
    try {
      await updateHelpRequest(id, { status });
      toast.success(`Help request ${status}`);
      fetchData();
    } catch {
      toast.error('Failed to update help request');
    }
  };

  const upcomingBookings = bookings.filter((b) => ['pending', 'confirmed'].includes(b.status));

  const handleBookingStatus = async (bookingId, newStatus) => {
    const label = newStatus === 'confirmed' ? 'confirm' : newStatus === 'cancelled' ? 'reject' : newStatus;
    try {
      await updateBooking(bookingId, { status: newStatus });
      toast.success(`Booking #${bookingId} ${label}ed`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to ${label} booking`);
    }
  };

  const tabs = [
    { key: 'bookings', label: 'Bookings', icon: FiCalendar, count: upcomingBookings.length },
    { key: 'bills', label: 'Pending Bills', icon: FiDollarSign, count: bills.length },
    { key: 'help', label: 'Help Requests', icon: FiHelpCircle, count: helpRequests.length },
    { key: 'notifications', label: 'Notifications', icon: FiBell, count: notifications.filter((n) => !n.is_read).length },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark">Hall Manager</h1>
            <p className="text-gray-400 mt-1 text-sm">Manage bills, help requests & notifications</p>
          </div>
          <button onClick={() => fetchData(true)} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <FiRefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`p-5 rounded-2xl border text-left transition-all ${
                tab === t.key ? 'bg-white border-primary/30 shadow-sm' : 'bg-white border-gray-100 hover:border-gray-200'
              }`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                tab === t.key ? 'bg-primary/10' : 'bg-gray-50'
              }`}>
                <t.icon className={`w-5 h-5 ${tab === t.key ? 'text-primary' : 'text-gray-400'}`} />
              </div>
              <p className="text-2xl font-bold text-dark">{t.count}</p>
              <p className="text-xs text-gray-400 mt-1">{t.label}</p>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
          </div>
        ) : (
          <>
            {/* Bookings Tab */}
            {tab === 'bookings' && (
              <div className="space-y-4">
                {upcomingBookings.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiCalendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No upcoming bookings</p>
                  </div>
                ) : (
                  upcomingBookings.map((booking) => (
                    <div key={booking.id} className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-dark text-lg">Booking #{booking.id}</h3>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                              booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                              booking.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              booking.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                              'bg-blue-50 text-blue-700 border-blue-200'
                            }`}>{booking.status}</span>
                          </div>
                          <p className="text-sm text-gray-400">{booking.user_name}</p>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FiCalendar className="w-4 h-4 text-primary" />
                            <span className="font-medium">{booking.date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FiClock className="w-4 h-4 text-secondary" />
                            <span className="font-medium">{booking.time}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FiUsers className="w-4 h-4 text-blue-500" />
                            <span className="font-medium">{booking.guests} guests</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FiMapPin className="w-4 h-4 text-purple-500" />
                            <span className="font-medium">Table #{booking.table_number}</span>
                          </div>
                        </div>
                      </div>
                      {booking.special_requests && (
                        <div className="mt-3 p-3 bg-amber-50/50 rounded-lg border border-amber-100">
                          <p className="text-xs text-amber-600 font-medium">Special Request</p>
                          <p className="text-sm text-gray-600 mt-0.5">{booking.special_requests}</p>
                        </div>
                      )}
                      {/* Actions */}
                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                        {booking.status === 'pending' && (
                          <>
                            <button onClick={() => handleBookingStatus(booking.id, 'confirmed')}
                              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition-colors">
                              <FiCheck className="w-3.5 h-3.5" /> Confirm
                            </button>
                            <button onClick={() => handleBookingStatus(booking.id, 'cancelled')}
                              className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors">
                              <FiX className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <>
                            <button onClick={() => handleBookingStatus(booking.id, 'completed')}
                              className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-semibold hover:bg-blue-100 transition-colors">
                              <FiCheck className="w-3.5 h-3.5" /> Mark Completed
                            </button>
                            <button onClick={() => handleBookingStatus(booking.id, 'cancelled')}
                              className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors">
                              <FiX className="w-3.5 h-3.5" /> Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Bills Tab */}
            {tab === 'bills' && (
              <div className="space-y-4">
                {bills.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiCheck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No pending bills</p>
                  </div>
                ) : (
                  bills.map((bill) => (
                    <div key={bill.id} className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-semibold text-dark text-lg">Bill #{bill.id}</h3>
                            <span className="text-xs font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg border border-amber-200">
                              Order #{bill.order_id}
                            </span>
                            {bill.table_number && (
                              <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-200">
                                Table {bill.table_number}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-400">{bill.user_name} | {new Date(bill.created_at).toLocaleString()}</p>
                          <div className="flex gap-4 mt-2 text-sm">
                            <span className="text-gray-500">Subtotal: <span className="font-medium">₹{bill.subtotal}</span></span>
                            {Number(bill.discount) > 0 && <span className="text-emerald-600">Discount: -₹{bill.discount}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="text-2xl font-bold text-primary">₹{bill.total}</p>
                          <button onClick={() => handleMarkPaid(bill.id)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all btn-glow">
                            <FiCheck className="w-4 h-4" /> Mark Paid
                          </button>
                        </div>
                      </div>
                      {bill.items && bill.items.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
                          {bill.items.map((item) => (
                            <span key={item.id} className="text-xs bg-gray-50 px-3 py-1.5 rounded-lg text-gray-500 font-medium border border-gray-100">
                              {item.menu_item_name} x{item.quantity} - ₹{item.subtotal}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Help Requests Tab */}
            {tab === 'help' && (
              <div className="space-y-4">
                {helpRequests.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiCheck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No pending help requests</p>
                  </div>
                ) : (
                  helpRequests.map((req) => (
                    <div key={req.id} className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <FiAlertCircle className="w-5 h-5 text-secondary" />
                            <h3 className="font-semibold text-dark">Table {req.table_number}</h3>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                              req.help_type === 'manage_order' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}>
                              {req.help_type === 'manage_order' ? 'Manage Order' : 'General Help'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-400">
                            {req.user_name} | {new Date(req.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {req.status === 'pending' && (
                            <>
                              <button onClick={() => handleHelpStatus(req.id, 'acknowledged')}
                                className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-semibold hover:bg-blue-100 transition-colors">
                                Acknowledge
                              </button>
                              <button onClick={() => handleHelpStatus(req.id, 'resolved')}
                                className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition-colors">
                                Resolve
                              </button>
                            </>
                          )}
                          {req.status === 'acknowledged' && (
                            <button onClick={() => handleHelpStatus(req.id, 'resolved')}
                              className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition-colors">
                              Resolve
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Notifications Tab */}
            {tab === 'notifications' && (
              <div className="space-y-3">
                {notifications.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiBell className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No notifications</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`bg-white rounded-2xl p-5 border animate-fade-in ${
                      n.is_read ? 'border-gray-100' : 'border-primary/20 bg-primary/2'
                    }`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          n.notification_type === 'order_ready' ? 'bg-emerald-50' :
                          n.notification_type === 'bill_request' ? 'bg-amber-50' :
                          n.notification_type === 'help_request' ? 'bg-red-50' : 'bg-gray-50'
                        }`}>
                          {n.notification_type === 'order_ready' ? <FiCheck className="w-4 h-4 text-emerald-600" /> :
                           n.notification_type === 'bill_request' ? <FiDollarSign className="w-4 h-4 text-amber-600" /> :
                           n.notification_type === 'help_request' ? <FiAlertCircle className="w-4 h-4 text-red-600" /> :
                           <FiBell className="w-4 h-4 text-gray-500" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-dark text-sm">{n.title}</p>
                          <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
                          <p className="text-xs text-gray-300 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                        </div>
                        {!n.is_read && <span className="w-2.5 h-2.5 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
