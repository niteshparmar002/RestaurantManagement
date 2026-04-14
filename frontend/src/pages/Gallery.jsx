import { useState, useEffect } from 'react';
import { getGallery } from '../services/api';
import { FiX } from 'react-icons/fi';

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    setLoading(true);
    const params = activeFilter ? { category: activeFilter } : {};
    getGallery(params)
      .then((res) => setImages(res.data.results || res.data))
      .finally(() => setLoading(false));
  }, [activeFilter]);

  const filters = [
    { value: '', label: 'All' },
    { value: 'food', label: 'Food' },
    { value: 'interior', label: 'Interior' },
    { value: 'events', label: 'Events' },
    { value: 'staff', label: 'Staff' },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="relative bg-dark py-20 text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="relative z-10">
          <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3 block">Our Space</span>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">Gallery</h1>
          <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary rounded-full mx-auto mt-5" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex justify-center gap-2.5 mb-12">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                activeFilter === f.value
                  ? 'bg-gradient-to-r from-primary to-primary-dark text-white shadow-md shadow-primary/20'
                  : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton aspect-square rounded-2xl" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">📸</p>
            <p className="text-gray-400 text-lg">No images in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((img) => (
              <div
                key={img.id}
                onClick={() => setLightbox(img)}
                className="relative group cursor-pointer overflow-hidden rounded-2xl aspect-square"
              >
                <img
                  src={img.image} alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-end">
                  <div className="p-5 text-white translate-y-2 group-hover:translate-y-0 transition-transform">
                    <p className="font-semibold">{img.title}</p>
                    <p className="text-sm text-gray-300 capitalize">{img.category}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <div className="fixed inset-0 bg-dark/95 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors" onClick={() => setLightbox(null)}>
            <FiX className="w-8 h-8" />
          </button>
          <div className="max-w-4xl max-h-[90vh] animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.image} alt={lightbox.title} className="max-w-full max-h-[80vh] object-contain rounded-2xl" />
            <div className="text-center mt-5 text-white">
              <h3 className="text-xl font-display font-semibold">{lightbox.title}</h3>
              {lightbox.description && <p className="text-gray-400 mt-1">{lightbox.description}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
