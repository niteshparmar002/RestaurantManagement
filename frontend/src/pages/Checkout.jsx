import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder, validateCoupon } from '../services/api';
import toast from 'react-hot-toast';
import { FiTag, FiCheck } from 'react-icons/fi';

export default function Checkout() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    delivery_address: user?.address || '',
    phone: user?.phone || '',
    payment_method: 'cod',
    notes: '',
  });
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await validateCoupon({ code: couponCode, order_total: cart.total });
      setDiscount(parseFloat(res.data.calculated_discount));
      setCouponApplied(true);
      toast.success(`Coupon applied! You save ₹${res.data.calculated_discount}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid coupon');
      setDiscount(0);
      setCouponApplied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.delivery_address || !form.phone) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const data = { ...form };
      if (couponApplied) data.coupon_code = couponCode;
      await placeOrder(data);
      await fetchCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const total = cart.total - discount;
  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-display font-bold text-dark mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl p-7 border border-gray-100">
              <h2 className="text-lg font-semibold text-dark mb-5">Delivery Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Delivery Address *</label>
                  <textarea name="delivery_address" value={form.delivery_address} onChange={handleChange} rows={3} required className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Phone Number *</label>
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} required className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Special Instructions</label>
                  <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} className={inputClass} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-gray-100">
              <h2 className="text-lg font-semibold text-dark mb-5">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { value: 'cod', label: 'Cash on Delivery' },
                  { value: 'online', label: 'Online Payment (UPI/Wallet)' },
                  { value: 'card', label: 'Credit/Debit Card' },
                ].map((opt) => (
                  <label key={opt.value} className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${
                    form.payment_method === opt.value ? 'border-primary bg-primary/5' : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                    <input type="radio" name="payment_method" value={opt.value} checked={form.payment_method === opt.value} onChange={handleChange} className="accent-primary" />
                    <span className="font-medium text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-7 sticky top-24 border border-gray-100">
              <h2 className="text-lg font-semibold text-dark mb-5">Order Summary</h2>

              <div className="space-y-3 mb-5">
                {cart.items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-500">{item.menu_item_detail?.name} x{item.quantity}</span>
                    <span className="font-medium text-gray-700">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-gray-600">₹{cart.total}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold border-t border-gray-100 pt-3">
                  <span className="text-dark">Total</span>
                  <span className="text-primary">₹{total}</span>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <div className="relative flex-1">
                  <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input
                    type="text" placeholder="Coupon code" value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)} disabled={couponApplied}
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary transition-all"
                  />
                </div>
                <button
                  type="button" onClick={handleCoupon} disabled={couponApplied}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    couponApplied ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {couponApplied ? <FiCheck /> : 'Apply'}
                </button>
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full mt-6 bg-gradient-to-r from-primary to-primary-dark text-white py-4 rounded-2xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-primary/25 disabled:opacity-50 btn-glow"
              >
                {loading ? 'Placing Order...' : `Place Order - ₹${total}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
