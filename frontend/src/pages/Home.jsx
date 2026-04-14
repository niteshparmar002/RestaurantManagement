import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMenuItems, getReviews } from '../services/api';
import MenuCard from '../components/MenuCard';
import StarRating from '../components/StarRating';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { FiArrowRight, FiClock, FiTruck, FiAward, FiUsers } from 'react-icons/fi';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getMenuItems({ is_featured: true, page_size: 6 }),
      getReviews(),
    ]).then(([menuRes, reviewRes]) => {
      setFeatured(menuRes.data.results || menuRes.data);
      setReviews((reviewRes.data.results || reviewRes.data).slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[650px] flex items-center overflow-hidden bg-dark texture-overlay">
        {/* Decorative gradients */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />

        <div className="relative max-w-7xl mx-auto px-4 py-24 z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 animate-fade-in">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm text-gray-300 font-medium">Welcome to Savoria</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-[1.1] animate-fade-in">
              Where Every Bite{' '}
              <span className="gradient-text">Tells a Story</span>
            </h1>

            <p className="text-lg text-gray-400 mb-10 max-w-xl leading-relaxed animate-fade-in">
              Experience culinary artistry with fresh, locally-sourced ingredients prepared by world-class chefs in the heart of New Delhi.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in">
              <Link
                to="/menu"
                className="bg-gradient-to-r from-primary to-primary-dark text-white px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 inline-flex items-center gap-2 btn-glow"
              >
                Explore Menu <FiArrowRight />
              </Link>
              <Link
                to="/booking"
                className="border border-white/20 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-white/10 backdrop-blur-sm transition-all duration-300 inline-flex items-center gap-2"
              >
                Book a Table
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-14 animate-fade-in">
              {[
                { value: '10K+', label: 'Happy Customers' },
                { value: '45+', label: 'Menu Items' },
                { value: '4.8', label: 'Avg Rating' },
              ].map((stat, i) => (
                <div key={i}>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: FiAward, title: 'Premium Quality', desc: 'Fresh ingredients sourced daily', color: 'from-primary/10 to-emerald-50', iconColor: 'text-primary' },
              { icon: FiClock, title: 'Fast Service', desc: 'Quick preparation & delivery', color: 'from-secondary/10 to-amber-50', iconColor: 'text-secondary' },
              { icon: FiTruck, title: 'Free Delivery', desc: 'On orders above Rs.500', color: 'from-blue-500/10 to-blue-50', iconColor: 'text-blue-500' },
              { icon: FiUsers, title: 'Happy Guests', desc: '10,000+ customers served', color: 'from-purple-500/10 to-purple-50', iconColor: 'text-purple-500' },
            ].map((f, i) => (
              <div key={i} className="text-center p-6 rounded-2xl hover:bg-gray-50/50 transition-colors animate-fade-in">
                <div className={`w-14 h-14 bg-gradient-to-br ${f.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <f.icon className={`w-6 h-6 ${f.iconColor}`} />
                </div>
                <h3 className="font-semibold text-dark mb-1">{f.title}</h3>
                <p className="text-sm text-gray-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Menu */}
      <section className="py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-3">Our Specialties</span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-dark">Featured Dishes</h2>
            <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary rounded-full mx-auto mt-5" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
              : featured.map((item) => <MenuCard key={item.id} item={item} />)
            }
          </div>
          <div className="text-center mt-12">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-dark text-white px-8 py-3.5 rounded-2xl font-semibold hover:bg-dark-light transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
            >
              View Full Menu <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-14">
              <span className="inline-block text-secondary font-semibold text-sm uppercase tracking-widest mb-3">Testimonials</span>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-dark">What Our Guests Say</h2>
              <div className="w-16 h-1 bg-gradient-to-r from-secondary to-secondary-light rounded-full mx-auto mt-5" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {reviews.map((review) => (
                <div key={review.id} className="bg-gray-50 p-7 rounded-2xl animate-fade-in border border-gray-100 hover:border-primary/20 transition-colors">
                  <StarRating rating={review.rating} readonly size="sm" />
                  <p className="text-gray-600 mt-4 mb-5 leading-relaxed">"{review.comment}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center">
                      <span className="text-primary font-bold text-sm">{review.user_name?.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-dark text-sm">{review.user_name}</p>
                      <p className="text-xs text-gray-400">Verified Guest</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark-light to-dark" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-secondary/15 rounded-full blur-[100px]" />

        <div className="relative max-w-3xl mx-auto px-4 text-center z-10">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4">Ready?</span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-5">Ready for a Culinary Adventure?</h2>
          <p className="text-lg mb-10 text-gray-400">Reserve your table and experience the magic of Savoria</p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-10 py-4 rounded-2xl text-lg font-semibold hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-1 btn-glow"
          >
            Reserve Now <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}
