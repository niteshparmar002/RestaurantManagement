import { useState, useEffect } from 'react';
import { getStaff, createStaff, updateStaff, deleteStaff } from '../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUser, FiSearch } from 'react-icons/fi';

const roleOptions = [
  { value: 'staff', label: 'Staff' },
  { value: 'chef', label: 'Chef' },
  { value: 'head_chef', label: 'Head Chef' },
  { value: 'hall_manager', label: 'Hall Manager' },
  { value: 'admin', label: 'Admin' },
];

const roleColors = {
  admin: 'bg-purple-50 text-purple-700 border-purple-200',
  staff: 'bg-gray-50 text-gray-700 border-gray-200',
  chef: 'bg-orange-50 text-orange-700 border-orange-200',
  head_chef: 'bg-red-50 text-red-700 border-red-200',
  hall_manager: 'bg-blue-50 text-blue-700 border-blue-200',
};

const emptyForm = { username: '', email: '', first_name: '', last_name: '', phone: '', address: '', role: 'staff', specialty: '', password: '' };

export default function StaffManagement() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchStaff = () => {
    setLoading(true);
    const params = {};
    if (roleFilter) params.role = roleFilter;
    getStaff(params)
      .then((res) => setStaffList(res.data.results || res.data || []))
      .catch(() => toast.error('Failed to load staff'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStaff(); }, [roleFilter]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({ username: s.username, email: s.email, first_name: s.first_name || '', last_name: s.last_name || '', phone: s.phone || '', address: s.address || '', role: s.role, specialty: s.specialty || '', password: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...form };
      if (!data.password) delete data.password;
      if (editing) {
        delete data.username;
        await updateStaff(editing.id, data);
        toast.success(`${form.first_name || form.username} updated`);
      } else {
        await createStaff(data);
        toast.success(`${form.first_name || form.username} added`);
      }
      setShowModal(false);
      fetchStaff();
    } catch (err) {
      const errors = err.response?.data;
      if (errors) {
        const msg = Object.entries(errors).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join(', ');
        toast.error(msg);
      } else {
        toast.error('Failed to save');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!confirm(`Remove ${s.first_name || s.username}?`)) return;
    try {
      await deleteStaff(s.id);
      toast.success(`${s.first_name || s.username} removed`);
      fetchStaff();
    } catch {
      toast.error('Failed to remove staff member');
    }
  };

  const filtered = staffList.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (s.username + s.first_name + s.last_name + s.email + s.specialty).toLowerCase().includes(q);
  });

  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark">Staff Management</h1>
            <p className="text-gray-400 mt-1 text-sm">Add, edit and manage staff members</p>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all btn-glow">
            <FiPlus className="w-4 h-4" /> Add Staff
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search staff..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary transition-all" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary transition-all">
            <option value="">All Roles</option>
            {roleOptions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>

        {/* Staff Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-44 rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <FiUser className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No staff members found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl p-6 border border-gray-100 card-hover animate-fade-in">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center">
                      <span className="text-primary font-bold">{(s.first_name || s.username).charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark">{s.first_name} {s.last_name}</h3>
                      <p className="text-xs text-gray-400">@{s.username}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${roleColors[s.role] || roleColors.staff}`}>
                    {s.role.replace('_', ' ')}
                  </span>
                </div>
                {s.email && <p className="text-xs text-gray-400 mb-1">{s.email}</p>}
                {s.phone && <p className="text-xs text-gray-400 mb-1">{s.phone}</p>}
                {s.specialty && (
                  <p className="text-xs text-primary font-medium mt-2">Specialty: {s.specialty}</p>
                )}
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button onClick={() => openEdit(s)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-100 transition-colors">
                    <FiEdit2 className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => handleDelete(s)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                    <FiTrash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="p-7 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-display font-bold text-dark">{editing ? 'Edit Staff Member' : 'Add Staff Member'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <FiX className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-7 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">First Name</label>
                  <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Last Name</label>
                  <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className={inputClass} />
                </div>
              </div>
              {!editing && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Username *</label>
                  <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required className={inputClass} />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Role *</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required className={inputClass}>
                    {roleOptions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Specialty</label>
                  <input value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} placeholder="e.g., Grills, Desserts" className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">{editing ? 'New Password' : 'Password'}</label>
                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editing ? 'Leave blank to keep' : ''} required={!editing} className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Address</label>
                <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className={inputClass} />
              </div>
              <button type="submit" disabled={saving}
                className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-2xl font-semibold transition-all hover:shadow-xl hover:shadow-primary/25 disabled:opacity-50 btn-glow">
                {saving ? 'Saving...' : editing ? 'Update Staff Member' : 'Add Staff Member'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
