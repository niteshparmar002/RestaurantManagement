import { useState, useEffect, useCallback, useRef } from 'react';
import { getKitchenOrders, getChefQueue, assignChef, markDishCooked, approveEdit, approveCancel, getStaff } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiRefreshCw, FiCheck, FiX, FiUser, FiClock, FiAlertTriangle } from 'react-icons/fi';

const dishStatusColors = {
  ordered: 'bg-amber-50 text-amber-700 border-amber-200',
  cooking: 'bg-orange-50 text-orange-700 border-orange-200',
  cooked: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  served: 'bg-blue-50 text-blue-700 border-blue-200',
  cancel_requested: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
};

export default function KitchenDisplay() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [myQueue, setMyQueue] = useState([]);
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('orders');

  const isHeadChef = user?.role === 'head_chef' || user?.role === 'admin' || user?.is_superuser;
  const intervalRef = useRef(null);

  const fetchOrders = useCallback(() => {
    const promises = [getKitchenOrders().catch(() => ({ data: { results: [] } }))];
    if (!isHeadChef) {
      promises.push(getChefQueue().catch(() => ({ data: { results: [] } })));
    }
    return Promise.all(promises).then((results) => {
      setOrders(results[0].data.results || results[0].data || []);
      if (!isHeadChef) {
        setMyQueue(results[1]?.data.results || results[1]?.data || []);
      }
    }).catch(() => {});
  }, [isHeadChef]);

  // Load chefs once (not on every poll)
  useEffect(() => {
    if (!isHeadChef) return;
    Promise.all([
      getStaff({ role: 'chef' }).catch(() => ({ data: [] })),
      getStaff({ role: 'head_chef' }).catch(() => ({ data: [] })),
    ]).then(([chefsRes, headRes]) => {
      setChefs([
        ...(chefsRes.data.results || chefsRes.data || []),
        ...(headRes.data.results || headRes.data || []),
      ]);
    });
  }, [isHeadChef]);

  // Initial load
  useEffect(() => {
    setLoading(true);
    fetchOrders().finally(() => setLoading(false));
  }, [fetchOrders]);

  // Auto-refresh orders every 30 seconds — silent
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(fetchOrders, 30000);
    return () => clearInterval(intervalRef.current);
  }, [fetchOrders]);

  const handleAssignChef = async (itemId, chefId) => {
    try {
      await assignChef(itemId, { chef_id: chefId });
      toast.success('Chef assigned');
      fetchOrders();
    } catch {
      toast.error('Failed to assign chef');
    }
  };

  const handleMarkCooked = async (itemId) => {
    try {
      const res = await markDishCooked(itemId);
      if (res.data.all_cooked) {
        toast.success('All dishes cooked! Order is ready for serving.');
      } else {
        toast.success('Dish marked as cooked');
      }
      fetchOrders();
    } catch {
      toast.error('Failed to mark as cooked');
    }
  };

  const handleApproveEdit = async (itemId, action, newQty = null) => {
    try {
      const data = { action };
      if (newQty !== null) data.new_quantity = newQty;
      await approveEdit(itemId, data);
      toast.success(action === 'approve' ? 'Edit approved' : 'Edit rejected');
      fetchOrders();
    } catch {
      toast.error('Failed to process edit request');
    }
  };

  const handleApproveCancel = async (orderId, action, itemIds = []) => {
    try {
      const data = { action };
      if (itemIds.length) data.item_ids = itemIds;
      await approveCancel(orderId, data);
      toast.success('Cancellation processed');
      fetchOrders();
    } catch {
      toast.error('Failed to process cancellation');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 pt-10">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-48 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark">Kitchen Display</h1>
            <p className="text-gray-400 mt-1 text-sm">
              {isHeadChef ? 'Manage orders, assign chefs & mark dishes cooked' : 'Your assigned dish queue'}
            </p>
          </div>
          <button onClick={() => { setLoading(true); fetchOrders().finally(() => setLoading(false)); }} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <FiRefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Tabs for chef */}
        {!isHeadChef && (
          <div className="flex gap-2 mb-6">
            {['orders', 'my-queue'].map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  tab === t ? 'bg-primary text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}>
                {t === 'orders' ? 'All Orders' : 'My Queue'}
              </button>
            ))}
          </div>
        )}

        {/* My Queue (for chefs) */}
        {!isHeadChef && tab === 'my-queue' && (
          <div className="space-y-4">
            {myQueue.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                <FiClock className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">No dishes in your queue</p>
              </div>
            ) : (
              myQueue.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-dark text-lg">{item.menu_item_name}</h3>
                      <p className="text-sm text-gray-400">{item.menu_item_category} | Order #{item.order_id} {item.table_number && `| Table ${item.table_number}`}</p>
                      <p className="text-sm text-gray-500 mt-1">Qty: {item.quantity}</p>
                    </div>
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${dishStatusColors[item.dish_status]}`}>
                      {item.dish_status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* All Orders */}
        {(isHeadChef || tab === 'orders') && (
          <div className="space-y-6">
            {orders.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                <FiCheck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">No active orders</p>
              </div>
            ) : (
              orders.map((order) => {
                const hasCancelRequests = order.items?.some((i) => i.dish_status === 'cancel_requested');
                return (
                  <div key={order.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-fade-in">
                    {/* Order Header */}
                    <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-dark text-lg">Order #{order.id}</h3>
                          {order.table_number && (
                            <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-200">
                              Table {order.table_number}
                            </span>
                          )}
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                            order.status === 'preparing' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                            order.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>{order.status}</span>
                        </div>
                        <p className="text-sm text-gray-400 mt-1">
                          {order.user_name} | {new Date(order.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                      {hasCancelRequests && isHeadChef && (
                        <div className="flex gap-2">
                          <button onClick={() => handleApproveCancel(order.id, 'approve_all')}
                            className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors">
                            <FiCheck className="w-3.5 h-3.5" /> Approve All Cancels
                          </button>
                          <button onClick={() => handleApproveCancel(order.id, 'reject_all')}
                            className="flex items-center gap-1 px-3 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-100 transition-colors">
                            <FiX className="w-3.5 h-3.5" /> Reject All
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Dishes */}
                    <div className="divide-y divide-gray-50">
                      {order.items?.map((item) => (
                        <div key={item.id} className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-dark">{item.menu_item_name}</p>
                              <span className="text-xs text-gray-400">x{item.quantity}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${dishStatusColors[item.dish_status]}`}>
                                {item.dish_status.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {item.menu_item_category}
                              {item.assigned_chef_name && ` | Chef: ${item.assigned_chef_name}`}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {/* Cancel request actions */}
                            {item.dish_status === 'cancel_requested' && isHeadChef && (
                              <>
                                <button onClick={() => handleApproveEdit(item.id, 'approve')}
                                  className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                                  Approve Remove
                                </button>
                                <button onClick={() => handleApproveEdit(item.id, 'reject')}
                                  className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-100 transition-colors">
                                  Reject
                                </button>
                              </>
                            )}

                            {/* Assign chef — only for items not yet being cooked */}
                            {isHeadChef && item.dish_status === 'ordered' && (
                              <select
                                onChange={(e) => {
                                  if (e.target.value) handleAssignChef(item.id, parseInt(e.target.value));
                                  e.target.value = '';
                                }}
                                defaultValue=""
                                className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-primary"
                              >
                                <option value="" disabled>
                                  {item.assigned_chef_name ? `Chef: ${item.assigned_chef_name} (change)` : 'Assign Chef'}
                                </option>
                                {chefs.map((c) => (
                                  <option key={c.id} value={String(c.id)}>
                                    {c.first_name || c.username} {c.specialty && `(${c.specialty})`}
                                  </option>
                                ))}
                              </select>
                            )}

                            {/* Reassign chef — for cooking items, allow changing chef */}
                            {isHeadChef && item.dish_status === 'cooking' && (
                              <select
                                onChange={(e) => {
                                  if (e.target.value) handleAssignChef(item.id, parseInt(e.target.value));
                                  e.target.value = '';
                                }}
                                defaultValue=""
                                className="text-xs border border-orange-200 bg-orange-50 rounded-lg px-2 py-1.5 outline-none focus:border-primary"
                              >
                                <option value="" disabled>
                                  {item.assigned_chef_name ? `Chef: ${item.assigned_chef_name} (reassign)` : 'Assign Chef'}
                                </option>
                                {chefs.map((c) => (
                                  <option key={c.id} value={String(c.id)}>
                                    {c.first_name || c.username} {c.specialty && `(${c.specialty})`}
                                  </option>
                                ))}
                              </select>
                            )}

                            {/* Mark as cooked — only for items currently being cooked */}
                            {isHeadChef && item.dish_status === 'cooking' && (
                              <button onClick={() => handleMarkCooked(item.id)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors">
                                <FiCheck className="w-3.5 h-3.5" /> Mark Cooked
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
