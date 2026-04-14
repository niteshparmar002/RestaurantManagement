import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowLeft } from 'react-icons/fi';

export default function Cart() {
  const { cart, updateItem, removeItem, emptyCart } = useCart();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
            <FiShoppingBag className="w-8 h-8 text-gray-300" />
          </div>
          <h2 className="text-2xl font-display font-bold text-dark mb-2">Please Login</h2>
          <p className="text-gray-400 mb-7">Login to view your cart</p>
          <Link to="/login" className="bg-gradient-to-r from-primary to-primary-dark text-white px-7 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all">
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
            <FiShoppingBag className="w-8 h-8 text-gray-300" />
          </div>
          <h2 className="text-2xl font-display font-bold text-dark mb-2">Your Cart is Empty</h2>
          <p className="text-gray-400 mb-7">Add some delicious items from our menu!</p>
          <Link to="/menu" className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-7 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all">
            <FiArrowLeft /> Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-display font-bold text-dark">Shopping Cart</h1>
          <button onClick={emptyCart} className="text-red-400 text-sm hover:text-red-500 flex items-center gap-1.5 font-medium transition-colors">
            <FiTrash2 className="w-4 h-4" /> Clear All
          </button>
        </div>

        <div className="space-y-4 mb-8">
          {cart.items.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl p-5 flex items-center gap-5 animate-fade-in border border-gray-100 card-hover">
              <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                {item.menu_item_detail?.image ? (
                  <img src={item.menu_item_detail.image} alt={item.menu_item_detail.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-amber-50 flex items-center justify-center text-2xl">🍽️</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-dark truncate">{item.menu_item_detail?.name}</h3>
                <p className="text-primary font-semibold mt-0.5">₹{item.menu_item_detail?.price}</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => updateItem(item.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-colors"
                >
                  <FiMinus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center font-semibold text-dark">{item.quantity}</span>
                <button
                  onClick={() => updateItem(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-colors"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="font-bold text-dark w-20 text-right">₹{item.subtotal}</p>

              <button onClick={() => removeItem(item.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors">
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl p-7 border border-gray-100">
          <div className="flex justify-between text-lg mb-5">
            <span className="text-gray-500">Subtotal ({cart.item_count} items)</span>
            <span className="font-bold text-dark text-xl">₹{cart.total}</span>
          </div>
          <Link
            to="/checkout"
            className="block w-full bg-gradient-to-r from-primary to-primary-dark text-white text-center py-4 rounded-2xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 btn-glow"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
