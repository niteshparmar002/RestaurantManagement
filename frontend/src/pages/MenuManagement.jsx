import { useState, useEffect } from 'react';
import { getCategories, getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, createCategory, updateCategory, deleteCategory } from '../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSearch, FiEye, FiEyeOff, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const emptyForm = {
  name: '', description: '', price: '', category: '', is_vegetarian: false,
  is_featured: false, is_available: true, preparation_time: 15, image: null,
};

export default function MenuManagement() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showCatList, setShowCatList] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editingCat, setEditingCat] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      getMenuItems({ page_size: 200 }),
      getCategories(),
    ]).then(([itemsRes, catsRes]) => {
      setItems(itemsRes.data.results || itemsRes.data || []);
      setCategories(catsRes.data.results || catsRes.data || []);
    }).catch(() => toast.error('Failed to load menu'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name, description: item.description || '', price: item.price,
      category: item.category, is_vegetarian: item.is_vegetarian,
      is_featured: item.is_featured, is_available: item.is_available,
      preparation_time: item.preparation_time, image: null,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', form.price);
      formData.append('category', form.category);
      formData.append('is_vegetarian', form.is_vegetarian);
      formData.append('is_featured', form.is_featured);
      formData.append('is_available', form.is_available);
      formData.append('preparation_time', form.preparation_time);
      if (form.image) formData.append('image', form.image);

      if (editing) {
        await updateMenuItem(editing.id, formData);
        toast.success(`${form.name} updated`);
      } else {
        await createMenuItem(formData);
        toast.success(`${form.name} added`);
      }
      setShowModal(false);
      fetchData();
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

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteMenuItem(item.id);
      toast.success(`${item.name} deleted`);
      fetchData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleToggleAvailable = async (item) => {
    try {
      const formData = new FormData();
      formData.append('is_available', !item.is_available);
      await updateMenuItem(item.id, formData);
      toast.success(`${item.name} ${!item.is_available ? 'enabled' : 'disabled'}`);
      fetchData();
    } catch {
      toast.error('Failed to update');
    }
  };

  const openAddCat = () => { setEditingCat(null); setCatForm({ name: '', description: '' }); setShowCatModal(true); };
  const openEditCat = (cat) => { setEditingCat(cat); setCatForm({ name: cat.name, description: cat.description || '' }); setShowCatModal(true); };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCat) {
        await updateCategory(editingCat.id, catForm);
        toast.success(`Category "${catForm.name}" updated`);
      } else {
        await createCategory(catForm);
        toast.success(`Category "${catForm.name}" added`);
      }
      setCatForm({ name: '', description: '' });
      setEditingCat(null);
      setShowCatModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.name?.[0] || 'Failed to save category');
    }
  };

  const handleDeleteCategory = async (cat) => {
    const itemCount = items.filter((i) => i.category === cat.id).length;
    if (itemCount > 0) {
      toast.error(`Cannot delete "${cat.name}" — it has ${itemCount} items. Move or delete them first.`);
      return;
    }
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await deleteCategory(cat.id);
      toast.success(`Category "${cat.name}" deleted`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to delete category');
    }
  };

  const filtered = items.filter((item) => {
    if (categoryFilter && String(item.category) !== categoryFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return item.name.toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q);
    }
    return true;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [categoryFilter, search]);

  const getCatName = (catId) => categories.find((c) => c.id === catId)?.name || '';
  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark">Menu Management</h1>
            <p className="text-gray-400 mt-1 text-sm">Add, edit and manage menu items & categories</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowCatList(!showCatList)}
              className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium transition-colors ${showCatList ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              Categories
            </button>
            <button onClick={openAdd}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all btn-glow">
              <FiPlus className="w-4 h-4" /> Add Item
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search items..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary transition-all" />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary transition-all">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
          </select>
          <span className="text-sm text-gray-400 self-center">{filtered.length} items</span>
        </div>

        {/* Categories Panel */}
        {showCatList && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-dark">Categories</h2>
              <button onClick={openAddCat}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-xs font-semibold hover:bg-primary/20 transition-colors">
                <FiPlus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {categories.map((cat) => {
                const itemCount = items.filter((i) => i.category === cat.id).length;
                return (
                  <div key={cat.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-dark text-sm truncate">{cat.name}</p>
                      <p className="text-xs text-gray-400">{itemCount} items</p>
                    </div>
                    <div className="flex items-center gap-1 ml-3">
                      <button onClick={() => openEditCat(cat)}
                        className="p-1.5 hover:bg-white rounded-lg transition-colors" title="Edit">
                        <FiEdit2 className="w-3.5 h-3.5 text-gray-500" />
                      </button>
                      {itemCount === 0 ? (
                        <button onClick={() => handleDeleteCategory(cat)}
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <FiTrash2 className="w-3.5 h-3.5 text-red-500" />
                        </button>
                      ) : (
                        <span className="p-1.5 opacity-20 cursor-not-allowed" title="Has items — cannot delete">
                          <FiTrash2 className="w-3.5 h-3.5 text-gray-400" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Items Table */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/80">
                  <tr className="text-[10px] text-gray-400 uppercase tracking-wider">
                    <th className="text-left px-5 py-3 font-semibold">Item</th>
                    <th className="text-left px-5 py-3 font-semibold">Category</th>
                    <th className="text-right px-5 py-3 font-semibold">Price</th>
                    <th className="text-center px-5 py-3 font-semibold">Type</th>
                    <th className="text-center px-5 py-3 font-semibold">Status</th>
                    <th className="text-right px-5 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {paginated.map((item) => (
                    <tr key={item.id} className={`hover:bg-gray-50/50 transition-colors ${!item.is_available ? 'opacity-50' : ''}`}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">🍽️</div>
                          )}
                          <div>
                            <p className="font-medium text-dark text-sm">{item.name}</p>
                            <p className="text-[11px] text-gray-400 line-clamp-1 max-w-[200px]">{item.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs bg-gray-100 px-2.5 py-1 rounded-lg text-gray-600 font-medium">{getCatName(item.category)}</span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className="font-bold text-primary">₹{item.price}</span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {item.is_vegetarian && <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">VEG</span>}
                          {item.is_featured && <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200">FEATURED</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button onClick={() => handleToggleAvailable(item)}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer ${
                            item.is_available
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-600 border-red-200'
                          }`}>
                          {item.is_available ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => openEdit(item)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Edit">
                            <FiEdit2 className="w-3.5 h-3.5 text-gray-500" />
                          </button>
                          <button onClick={() => handleDelete(item)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                            <FiTrash2 className="w-3.5 h-3.5 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {paginated.length === 0 && (
              <div className="p-16 text-center">
                <p className="text-gray-400 font-medium">No items found</p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-5 border-t border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-400">
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} items
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page <= 1}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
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
          </div>
        )}
      </div>

      {/* Add/Edit Item Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="p-7 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-display font-bold text-dark">{editing ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <FiX className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-7 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Price (₹) *</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className={inputClass}>
                    <option value="" disabled>Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Prep Time (min)</label>
                  <input type="number" value={form.preparation_time} onChange={(e) => setForm({ ...form, preparation_time: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Image</label>
                  <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
                    className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_vegetarian} onChange={(e) => setForm({ ...form, is_vegetarian: e.target.checked })} className="w-4 h-4 accent-emerald-500 rounded" />
                  <span className="text-sm font-medium text-gray-600">Vegetarian</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="w-4 h-4 accent-amber-500 rounded" />
                  <span className="text-sm font-medium text-gray-600">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} className="w-4 h-4 accent-primary rounded" />
                  <span className="text-sm font-medium text-gray-600">Available</span>
                </label>
              </div>
              <button type="submit" disabled={saving}
                className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-2xl font-semibold transition-all hover:shadow-xl hover:shadow-primary/25 disabled:opacity-50 btn-glow">
                {saving ? 'Saving...' : editing ? 'Update Item' : 'Add Item'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Category Modal */}
      {showCatModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm animate-fade-in">
            <div className="p-7 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-display font-bold text-dark">{editingCat ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => { setShowCatModal(false); setEditingCat(null); }} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <FiX className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-7 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Name *</label>
                <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Description</label>
                <textarea value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} rows={2} className={inputClass} />
              </div>
              <button type="submit"
                className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-2xl font-semibold transition-all hover:shadow-xl hover:shadow-primary/25 btn-glow">
                {editingCat ? 'Update Category' : 'Add Category'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
