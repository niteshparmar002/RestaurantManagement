import { FiPlus, FiClock } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

export default function MenuCard({ item }) {
  const { addToCart } = useCart();

  return (
    <div className="bg-white rounded-2xl overflow-hidden card-hover animate-fade-in group border border-gray-100">
      <div className="relative h-52 overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-emerald-50 via-green-50 to-amber-50 flex items-center justify-center">
            <span className="text-5xl drop-shadow-sm">🍽️</span>
          </div>
        )}

        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {item.is_vegetarian && (
            <span className="bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              Veg
            </span>
          )}
        </div>
        {item.is_featured && (
          <span className="absolute top-3 right-3 bg-gradient-to-r from-secondary to-secondary-light text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
            Chef's Pick
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-dark text-lg leading-snug">{item.name}</h3>
          <span className="text-primary font-bold text-lg whitespace-nowrap ml-2">₹{item.price}</span>
        </div>

        <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">{item.description}</p>

        <div className="flex justify-between items-center pt-3 border-t border-gray-50">
          <span className="text-xs text-gray-400 flex items-center gap-1.5">
            <FiClock className="w-3.5 h-3.5" /> {item.preparation_time} min
          </span>
          <button
            onClick={() => addToCart(item.id)}
            className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white pl-4 pr-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5"
          >
            Add <FiPlus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
