import { useState, useEffect } from 'react';
import { getOrders, cancelOrder, requestBill, editOrder } from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiPackage, FiClock, FiCheck, FiX, FiFileText, FiEdit, FiSlash, FiDollarSign, FiMessageSquare } from 'react-icons/fi';

const statusConfig = {
  pending: { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: FiClock, label: 'Pending' },
  confirmed: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: FiCheck, label: 'Confirmed' },
  preparing: { color: 'bg-orange-50 text-orange-700 border-orange-200', icon: FiClock, label: 'Preparing' },
  ready: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: FiCheck, label: 'Ready' },
  delivered: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: FiCheck, label: 'Delivered' },
  cancelled: { color: 'bg-red-50 text-red-700 border-red-200', icon: FiX, label: 'Cancelled' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchOrders = () => {
    getOrders()
      .then((res) => setOrders(res.data.results || res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleCancel = async (orderId) => {
    if (!confirm('Request to cancel this order? It will need chef approval.')) return;
    setActionLoading(orderId);
    try {
      await cancelOrder(orderId);
      toast.success('Cancellation request sent to kitchen');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel order');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRequestBill = async (orderId) => {
    setActionLoading(orderId);
    try {
      await requestBill(orderId);
      toast.success('Bill requested! The manager will bring it shortly.');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to request bill');
    } finally {
      setActionLoading(null);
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
        <h1 className="text-3xl font-display font-bold text-dark mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <FiPackage className="w-8 h-8 text-gray-300" />
            </div>
            <h2 className="text-2xl font-display font-bold text-dark mb-2">No Orders Yet</h2>
            <p className="text-gray-400 mb-7">Start ordering from our delicious menu!</p>
            <Link to="/menu" className="bg-gradient-to-r from-primary to-primary-dark text-white px-7 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all">
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const status = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = status.icon;
              return (
                <div key={order.id} className="bg-white rounded-2xl p-7 animate-fade-in border border-gray-100 card-hover">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                    <div>
                      <h3 className="font-semibold text-dark text-lg">Order #{order.id}</h3>
                      <p className="text-sm text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${status.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" /> {status.label}
                      </span>
                      <span className="text-xl font-bold text-primary">₹{order.total}</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-50 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {order.items?.map((item) => (
                        <span key={item.id} className={`text-xs px-3 py-1.5 rounded-lg font-medium border ${
                          item.dish_status === 'cooked' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                          item.dish_status === 'cooking' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                          item.dish_status === 'cancelled' ? 'bg-red-50 text-red-500 border-red-200 line-through' :
                          item.dish_status === 'cancel_requested' ? 'bg-red-50 text-red-500 border-red-200' :
                          'bg-gray-50 text-gray-500 border-gray-100'
                        }`}>
                          {item.menu_item_name} x{item.quantity}
                          {item.dish_status && item.dish_status !== 'ordered' && (
                            <span className="ml-1 opacity-70">({item.dish_status.replace('_', ' ')})</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-4">
                        {order.discount > 0 && (
                          <p className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-lg">Saved ₹{order.discount}</p>
                        )}
                        <p className="text-xs text-gray-400">Payment: {order.payment_method.toUpperCase()}</p>
                      </div>
                      <Link
                        to={`/invoice/${order.id}`}
                        className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
                      >
                        <FiFileText className="w-3.5 h-3.5" /> Invoice
                      </Link>
                    </div>

                    {/* Action Buttons */}
                    {!['delivered', 'cancelled'].includes(order.status) && (
                      <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-gray-100">
                        {['pending', 'confirmed', 'preparing'].includes(order.status) && (
                          <button
                            onClick={() => handleCancel(order.id)}
                            disabled={actionLoading === order.id}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
                          >
                            <FiSlash className="w-3.5 h-3.5" /> Cancel Order
                          </button>
                        )}
                        {['pending', 'confirmed', 'preparing'].includes(order.status) && (
                          <Link to={`/orders/${order.id}/edit`}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors">
                            <FiEdit className="w-3.5 h-3.5" /> Edit Order
                          </Link>
                        )}
                        {['ready', 'preparing', 'confirmed'].includes(order.status) && (
                          <button
                            onClick={() => handleRequestBill(order.id)}
                            disabled={actionLoading === order.id}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 text-amber-600 rounded-lg text-xs font-semibold hover:bg-amber-100 transition-colors disabled:opacity-50"
                          >
                            <FiDollarSign className="w-3.5 h-3.5" /> Request Bill
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <Link to={`/feedback?order=${order.id}`}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-primary/10 text-primary rounded-lg text-xs font-semibold hover:bg-primary/20 transition-colors">
                            <FiMessageSquare className="w-3.5 h-3.5" /> Give Feedback
                          </Link>
                        )}
                      </div>
                    )}
                    {order.status === 'delivered' && (
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <Link to={`/feedback?order=${order.id}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary/10 text-primary rounded-lg text-xs font-semibold hover:bg-primary/20 transition-colors">
                          <FiMessageSquare className="w-3.5 h-3.5" /> Give Feedback
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
