import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { FiUser, FiPackage, FiCalendar, FiEdit2, FiSave } from 'react-icons/fi';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '',
    phone: user?.phone || '', address: user?.address || '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      await refreshUser();
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-display font-bold text-dark mb-8">My Profile</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-7 text-center border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FiUser className="w-8 h-8 text-primary" />
              </div>
              <h2 className="font-semibold text-dark">{user?.first_name} {user?.last_name}</h2>
              <p className="text-sm text-gray-400 mt-0.5">@{user?.username}</p>
              <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                {user?.role}
              </span>
            </div>

            <Link to="/orders" className="flex items-center gap-3 bg-white rounded-2xl p-4 hover:bg-primary/5 transition-colors border border-gray-100 group">
              <div className="w-10 h-10 bg-gradient-to-br from-secondary/10 to-amber-50 rounded-xl flex items-center justify-center">
                <FiPackage className="w-4.5 h-4.5 text-secondary" />
              </div>
              <span className="font-medium text-dark text-sm group-hover:text-primary transition-colors">My Orders</span>
            </Link>

            <Link to="/my-bookings" className="flex items-center gap-3 bg-white rounded-2xl p-4 hover:bg-primary/5 transition-colors border border-gray-100 group">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-blue-50 rounded-xl flex items-center justify-center">
                <FiCalendar className="w-4.5 h-4.5 text-blue-500" />
              </div>
              <span className="font-medium text-dark text-sm group-hover:text-primary transition-colors">My Bookings</span>
            </Link>
          </div>

          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl p-7 border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-dark">Personal Information</h2>
                {!editing && (
                  <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-primary text-sm font-semibold hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-colors">
                    <FiEdit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1.5">First Name</label>
                      <input type="text" name="first_name" value={form.first_name} onChange={handleChange} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1.5">Last Name</label>
                      <input type="text" name="last_name" value={form.last_name} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">Phone</label>
                    <input type="tel" name="phone" value={form.phone} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">Address</label>
                    <textarea name="address" value={form.address} onChange={handleChange} rows={3} className={inputClass} />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={loading} className="bg-gradient-to-r from-primary to-primary-dark text-white px-6 py-2.5 rounded-xl font-semibold flex items-center gap-1.5 disabled:opacity-50 hover:shadow-lg hover:shadow-primary/25 transition-all text-sm">
                      <FiSave className="w-4 h-4" /> {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 text-sm font-medium transition-colors">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">First Name</p>
                      <p className="font-medium text-dark">{user?.first_name || '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Last Name</p>
                      <p className="font-medium text-dark">{user?.last_name || '-'}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Email</p>
                    <p className="font-medium text-dark">{user?.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Phone</p>
                    <p className="font-medium text-dark">{user?.phone || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Address</p>
                    <p className="font-medium text-dark">{user?.address || '-'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
