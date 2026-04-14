import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrder, getMenuItems, editOrder } from '../services/api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiPlus, FiMinus, FiTrash2, FiSearch } from 'react-icons/fi';

export default function EditOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');

  useEffect(() => {
    Promise.all([
      getOrder(id),
      getMenuItems({ page_size: 100 }),
    ]).then(([orderRes, menuRes]) => {
      setOrder(orderRes.data);
      setMenuItems(menuRes.data.results || menuRes.data || []);
    }).catch(() => {
      toast.error('Failed to load order');
      navigate('/orders');
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdateQuantity = async (itemId, newQty) => {
    setActionLoading(true);
    try {
      const res = await editOrder(id, { action: 'update_quantity', item_id: itemId, quantity: newQty });
      if (res.data.message) {
        toast.success(res.data.message);
      } else {
        toast.success('Quantity updated');
        setOrder(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveItem = async (itemId) => {
    setActionLoading(true);
    try {
      const res = await editOrder(id, { action: 'remove_item', item_id: itemId });
      toast.success(res.data.message || 'Removal request sent');
      // Refresh order
      const orderRes = await getOrder(id);
      setOrder(orderRes.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddItem = async (menuItemId) => {
    setActionLoading(true);
    try {
      const res = await editOrder(id, { action: 'add_item', menu_item: menuItemId, quantity: 1 });
      toast.success('Item added');
      setOrder(res.data);
      setShowAddMenu(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add item');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 pt-10">
        <div className="max-w-3xl mx-auto px-4 space-y-4">
          <div className="skeleton h-10 w-48 rounded-xl" />
          <div className="skeleton h-[400px] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) return null;

  const filteredMenu = menuItems.filter((m) =>
    m.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
    (m.category_name || '').toLowerCase().includes(menuSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button onClick={() => navigate('/orders')}
          className="flex items-center gap-2 text-gray-500 hover:text-dark text-sm font-medium transition-colors mb-6">
          <FiArrowLeft className="w-4 h-4" /> Back to Orders
        </button>

        <h1 className="text-3xl font-display font-bold text-dark mb-2">Edit Order #{order.id}</h1>
        <p className="text-gray-400 text-sm mb-8">Modify items, quantities, or add new dishes</p>

        {/* Current Items */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-6">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-dark">Order Items</h2>
            <button onClick={() => setShowAddMenu(!showAddMenu)}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary/10 text-primary rounded-xl text-sm font-semibold hover:bg-primary/20 transition-colors">
              <FiPlus className="w-4 h-4" /> Add Item
            </button>
          </div>

          <div className="divide-y divide-gray-50">
            {order.items?.map((item) => (
              <div key={item.id} className={`px-6 py-5 flex items-center justify-between gap-4 ${
                item.dish_status === 'cancelled' ? 'opacity-40' : ''
              }`}>
                <div className="flex-1">
                  <p className="font-medium text-dark">{item.menu_item_name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">₹{item.price} each</p>
                  {item.dish_status && item.dish_status !== 'ordered' && (
                    <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                      item.dish_status === 'cancel_requested' ? 'bg-red-50 text-red-600' :
                      item.dish_status === 'cancelled' ? 'bg-gray-100 text-gray-500' :
                      item.dish_status === 'cooked' ? 'bg-emerald-50 text-emerald-600' :
                      'bg-orange-50 text-orange-600'
                    }`}>{item.dish_status.replace('_', ' ')}</span>
                  )}
                </div>

                {!['cooked', 'served', 'cancelled', 'cancel_requested'].includes(item.dish_status) && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      disabled={actionLoading || item.quantity <= 1}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-30"
                    >
                      <FiMinus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-semibold text-dark">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      disabled={actionLoading}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-30"
                    >
                      <FiPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={actionLoading}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-30 ml-2"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <p className="font-bold text-primary w-20 text-right">₹{item.subtotal}</p>
              </div>
            ))}
          </div>

          <div className="p-6 border-t border-gray-100 flex justify-between items-center">
            <span className="text-gray-500 font-medium">Total</span>
            <span className="text-2xl font-bold text-primary">₹{order.total}</span>
          </div>
        </div>

        {/* Add Item Menu */}
        {showAddMenu && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-6 animate-fade-in">
            <div className="p-5 border-b border-gray-100">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input type="text" placeholder="Search menu items..." value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary transition-all" />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
              {filteredMenu.slice(0, 20).map((item) => (
                <button key={item.id} onClick={() => handleAddItem(item.id)} disabled={actionLoading}
                  className="w-full px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors text-left disabled:opacity-50">
                  <div>
                    <p className="font-medium text-dark text-sm">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.category_name || ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary text-sm">₹{item.price}</span>
                    <FiPlus className="w-4 h-4 text-primary" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
