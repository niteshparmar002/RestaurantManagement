import { useState, useEffect } from 'react';
import { getBookings, updateBooking } from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiUsers, FiCheck, FiX, FiPlus, FiMapPin, FiSlash, FiEdit } from 'react-icons/fi';

const statusConfig = {
  pending: { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: FiClock, label: 'Pending' },
  confirmed: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: FiCheck, label: 'Confirmed' },
  cancelled: { color: 'bg-red-50 text-red-700 border-red-200', icon: FiX, label: 'Cancelled' },
  completed: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: FiCheck, label: 'Completed' },
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    getBookings()
      .then((res) => setBookings(res.data.results || res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const [editModal, setEditModal] = useState(null);
  const [editForm, setEditForm] = useState({ date: '', time: '', guests: 2, duration: 2, special_requests: '' });
  const [saving, setSaving] = useState(false);

  const handleCancel = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await updateBooking(bookingId, { status: 'cancelled' });
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const openEdit = (booking) => {
    setEditForm({
      date: booking.date,
      time: booking.time?.slice(0, 5) || booking.time,
      guests: booking.guests,
      duration: booking.duration,
      special_requests: booking.special_requests || '',
    });
    setEditModal(booking);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateBooking(editModal.id, editForm);
      toast.success('Booking updated');
      setEditModal(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.non_field_errors?.[0] || 'Failed to update booking');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 pt-10">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-display font-bold text-dark">My Bookings</h1>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all btn-glow"
          >
            <FiPlus className="w-4 h-4" /> New Booking
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <FiCalendar className="w-8 h-8 text-gray-300" />
            </div>
            <h2 className="text-2xl font-display font-bold text-dark mb-2">No Bookings Yet</h2>
            <p className="text-gray-400 mb-7">Reserve a table for your next dining experience!</p>
            <Link
              to="/booking"
              className="bg-gradient-to-r from-primary to-primary-dark text-white px-7 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all"
            >
              Book a Table
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const status = statusConfig[booking.status] || statusConfig.pending;
              const StatusIcon = status.icon;
              const bookingDate = new Date(booking.date + 'T' + booking.time);
              const isPast = bookingDate < new Date();

              return (
                <div
                  key={booking.id}
                  className={`bg-white rounded-2xl p-7 animate-fade-in border border-gray-100 card-hover ${
                    isPast && booking.status !== 'cancelled' ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-dark text-lg">Booking #{booking.id}</h3>
                        {isPast && booking.status !== 'cancelled' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            Past
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">
                        Booked on {new Date(booking.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${status.color} self-start`}>
                      <StatusIcon className="w-3.5 h-3.5" /> {status.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50/80 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <FiCalendar className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Date</p>
                        <p className="text-sm font-semibold text-dark">{booking.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <FiClock className="w-4 h-4 text-secondary" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Time</p>
                        <p className="text-sm font-semibold text-dark">{booking.time}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <FiUsers className="w-4 h-4 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Guests</p>
                        <p className="text-sm font-semibold text-dark">{booking.guests} {booking.guests === 1 ? 'Guest' : 'Guests'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <FiMapPin className="w-4 h-4 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Table</p>
                        <p className="text-sm font-semibold text-dark">Table #{booking.table_number}</p>
                      </div>
                    </div>
                  </div>

                  {booking.special_requests && (
                    <div className="mt-4 p-3 bg-amber-50/50 rounded-lg border border-amber-100">
                      <p className="text-xs text-amber-600 font-medium">Special Request</p>
                      <p className="text-sm text-gray-600 mt-0.5">{booking.special_requests}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      Duration: {booking.duration} {booking.duration === 1 ? 'hour' : 'hours'}
                    </span>
                    {booking.status === 'pending' && !isPast && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(booking)}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors"
                        >
                          <FiEdit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleCancel(booking.id)}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors"
                        >
                          <FiSlash className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-fade-in">
            <div className="p-7 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-display font-bold text-dark">Edit Booking #{editModal.id}</h2>
              <button onClick={() => setEditModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <FiX className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleEdit} className="p-7 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                    <FiCalendar className="text-primary" /> Date
                  </label>
                  <input type="date" value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                    <FiClock className="text-primary" /> Time
                  </label>
                  <select value={editForm.time} onChange={(e) => setEditForm({ ...editForm, time: e.target.value })} required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all">
                    <option value="">Select time</option>
                    {['11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00',
                      '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                    <FiUsers className="text-primary" /> Guests
                  </label>
                  <select value={editForm.guests} onChange={(e) => setEditForm({ ...editForm, guests: parseInt(e.target.value) })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                    <FiClock className="text-secondary" /> Duration
                  </label>
                  <select value={editForm.duration} onChange={(e) => setEditForm({ ...editForm, duration: parseInt(e.target.value) })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Hour' : 'Hours'}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Special Requests</label>
                <textarea value={editForm.special_requests} onChange={(e) => setEditForm({ ...editForm, special_requests: e.target.value })}
                  rows={3} placeholder="Any special requirements..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
              </div>
              <button type="submit" disabled={saving}
                className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-2xl font-semibold transition-all hover:shadow-xl hover:shadow-primary/25 disabled:opacity-50 btn-glow">
                {saving ? 'Updating...' : 'Update Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
