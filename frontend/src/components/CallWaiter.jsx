import { useState, useEffect } from 'react';
import { createHelpRequest, getBookings } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiHelpCircle, FiX, FiPhone, FiClipboard } from 'react-icons/fi';

export default function CallWaiter() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [sending, setSending] = useState(false);

  // Only show for customers
  const isCustomer = user?.role === 'customer' || !user?.role;

  useEffect(() => {
    if (!isAuthenticated || !isCustomer) return;
    // Fetch user's confirmed bookings to get table numbers
    getBookings()
      .then((res) => {
        const bookings = res.data.results || res.data || [];
        const activeTables = bookings
          .filter((b) => ['confirmed', 'pending'].includes(b.status))
          .map((b) => ({ id: b.table, number: b.table_number }));
        // Deduplicate
        const unique = [...new Map(activeTables.map((t) => [t.id, t])).values()];
        setTables(unique);
        if (unique.length === 1) setSelectedTable(String(unique[0].id));
      })
      .catch(() => {});
  }, [isAuthenticated, isCustomer]);

  if (!isAuthenticated || !isCustomer) return null;

  const handleSubmit = async (helpType) => {
    if (!selectedTable) {
      toast.error('Please select your table number');
      return;
    }
    setSending(true);
    try {
      await createHelpRequest({ table: parseInt(selectedTable), help_type: helpType });
      toast.success(
        helpType === 'manage_order'
          ? 'A waiter will come to manage your order'
          : 'A waiter is on the way to help you'
      );
      setOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send request');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Help Button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-secondary to-secondary-light text-white w-14 h-14 rounded-full shadow-lg shadow-secondary/30 flex items-center justify-center hover:shadow-xl hover:shadow-secondary/40 hover:-translate-y-1 transition-all duration-300 btn-glow"
        title="Call a Waiter"
      >
        <FiHelpCircle className="w-6 h-6" />
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm animate-fade-in overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-display font-bold text-dark">Need Help?</h2>
              <button onClick={() => setOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <FiX className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6">
              {/* Table Selection */}
              <div className="mb-6">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Your Table</label>
                {tables.length > 0 ? (
                  <select
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  >
                    <option value="" disabled>Select your table</option>
                    {tables.map((t) => (
                      <option key={t.id} value={String(t.id)}>Table {t.number}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    placeholder="Enter table number"
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => handleSubmit('manage_order')}
                  disabled={sending}
                  className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-primary/30 hover:bg-primary/5 transition-all disabled:opacity-50 text-left"
                >
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FiClipboard className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-dark text-sm">Call waiter to manage order</p>
                    <p className="text-xs text-gray-400">Help with placing or modifying your order</p>
                  </div>
                </button>

                <button
                  onClick={() => handleSubmit('general_help')}
                  disabled={sending}
                  className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-primary/30 hover:bg-primary/5 transition-all disabled:opacity-50 text-left"
                >
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FiPhone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-dark text-sm">Call waiter for help</p>
                    <p className="text-xs text-gray-400">General assistance, requests, or questions</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
