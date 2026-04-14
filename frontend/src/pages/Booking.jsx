import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../services/api';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiUsers, FiCheck } from 'react-icons/fi';

export default function Booking() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    date: '', time: '', guests: 2, duration: 2, special_requests: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to book a table');
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      await createBooking(form);
      setSuccess(true);
      toast.success('Table booked successfully!');
    } catch (err) {
      const errors = err.response?.data;
      if (errors?.non_field_errors) toast.error(errors.non_field_errors[0]);
      else toast.error('Booking failed. Please try different date/time.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-xl p-12 text-center max-w-md animate-fade-in border border-gray-100">
          <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <FiCheck className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-display font-bold text-dark mb-2">Booking Confirmed!</h2>
          <p className="text-gray-400 mb-2">Your table has been reserved for</p>
          <p className="font-semibold text-dark text-lg">{form.date} at {form.time}</p>
          <p className="text-gray-400 mb-8">{form.guests} guest(s) - {form.duration} hour(s)</p>
          <button
            onClick={() => { setSuccess(false); setForm({ date: '', time: '', guests: 2, duration: 2, special_requests: '' }); }}
            className="bg-gradient-to-r from-primary to-primary-dark text-white px-7 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all"
          >
            Book Another Table
          </button>
        </div>
      </div>
    );
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];
  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="relative bg-dark py-20 text-center overflow-hidden">
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />
        <div className="relative z-10">
          <span className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3 block">Reservations</span>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">Book a Table</h1>
          <div className="w-16 h-1 bg-gradient-to-r from-secondary to-secondary-light rounded-full mx-auto mt-5" />
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-lg p-9 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                <FiCalendar className="text-primary" /> Date *
              </label>
              <input type="date" name="date" value={form.date} onChange={handleChange} min={minDate} required className={inputClass} />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                <FiClock className="text-primary" /> Time *
              </label>
              <select name="time" value={form.time} onChange={handleChange} required className={inputClass}>
                <option value="">Select time</option>
                {['11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00',
                  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                <FiUsers className="text-primary" /> Guests *
              </label>
              <select name="guests" value={form.guests} onChange={handleChange} className={inputClass}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                <FiClock className="text-secondary" /> Duration
              </label>
              <select name="duration" value={form.duration} onChange={handleChange} className={inputClass}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'Hour' : 'Hours'}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-600 mb-2">Special Requests</label>
            <textarea name="special_requests" value={form.special_requests} onChange={handleChange} rows={3} placeholder="Any special requirements..." className={inputClass} />
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full mt-8 bg-gradient-to-r from-primary to-primary-dark text-white py-4 rounded-2xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-primary/25 disabled:opacity-50 btn-glow"
          >
            {loading ? 'Checking Availability...' : 'Reserve Table'}
          </button>
        </form>
      </div>
    </div>
  );
}
