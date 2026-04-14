import { useState, useEffect } from 'react';
import { getCategories, getMenuItems } from '../services/api';
import MenuCard from '../components/MenuCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { FiSearch, FiGrid, FiList } from 'react-icons/fi';

export default function Menu() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data.results || res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page_size: 200 };
    if (activeCategory) params.category = activeCategory;
    if (search) params.search = search;
    if (vegOnly) params.is_vegetarian = true;

    getMenuItems(params)
      .then((res) => setItems(res.data.results || res.data))
      .finally(() => setLoading(false));
  }, [activeCategory, search, vegOnly]);

  // Group items by category when showing "All"
  const groupedItems = !activeCategory && !search
    ? categories
        .map((cat) => ({
          ...cat,
          items: items.filter((item) => item.category === cat.id),
        }))
        .filter((cat) => cat.items.length > 0)
    : null;

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header */}
      <div className="relative bg-dark py-20 text-center overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-secondary/10 rounded-full blur-[80px]" />
        <div className="relative z-10">
          <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3 block">Discover</span>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">Our Menu</h1>
          <p className="text-gray-400 mt-3">Indian, Chinese, Italian, Fast Food & more</p>
          <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary rounded-full mx-auto mt-5" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-8 flex flex-col md:flex-row gap-4 items-center border border-gray-100">
          <div className="relative flex-1 w-full">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer select-none bg-emerald-50 px-4 py-2.5 rounded-xl">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="w-4 h-4 accent-emerald-500 rounded"
            />
            <span className="text-sm font-medium text-emerald-700">Veg Only</span>
          </label>
        </div>

        {/* Categories */}
        <div className="flex gap-2.5 overflow-x-auto pb-4 mb-8 scrollbar-hide">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
              !activeCategory
                ? 'bg-gradient-to-r from-primary to-primary-dark text-white shadow-md shadow-primary/20'
                : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                activeCategory === cat.id
                  ? 'bg-gradient-to-r from-primary to-primary-dark text-white shadow-md shadow-primary/20'
                  : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              {cat.name} ({cat.item_count})
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
            {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        )}

        {/* Grouped by category (when "All" is selected and no search) */}
        {!loading && groupedItems && (
          <div className="space-y-12">
            {groupedItems.map((cat) => (
              <section key={cat.id} id={`cat-${cat.id}`}>
                <div className="flex items-center gap-4 mb-6">
                  <h2 className="text-2xl font-display font-bold text-dark">{cat.name}</h2>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent" />
                  <span className="text-xs text-gray-400 font-medium">{cat.items.length} items</span>
                </div>
                {cat.description && (
                  <p className="text-sm text-gray-400 -mt-4 mb-6">{cat.description}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
                  {cat.items.map((item) => <MenuCard key={item.id} item={item} />)}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Flat list (when a specific category or search is active) */}
        {!loading && !groupedItems && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
            {items.map((item) => <MenuCard key={item.id} item={item} />)}
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🍽️</p>
            <p className="text-gray-400 text-lg">No dishes found. Try a different search or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
