import { Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiMail, FiClock, FiArrowUpRight } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-dark text-gray-400 relative overflow-hidden">
      {/* Top decorative line */}
      <div className="h-1 bg-gradient-to-r from-primary via-secondary to-primary" />

      <div className="max-w-7xl mx-auto px-4 py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-2xl font-display font-bold text-white">Savoria</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Where culinary artistry meets warmth. Every dish is crafted with passion and the finest ingredients.
            </p>
            <div className="flex gap-3 mt-5">
              {['Fb', 'Ig', 'Tw'].map((s) => (
                <div key={s} className="w-9 h-9 rounded-lg bg-white/5 hover:bg-primary/20 flex items-center justify-center cursor-pointer transition-colors group">
                  <span className="text-xs font-semibold text-gray-500 group-hover:text-primary">{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { to: '/menu', label: 'Our Menu' },
                { to: '/booking', label: 'Book a Table' },
                { to: '/gallery', label: 'Gallery' },
                { to: '/contact', label: 'Contact Us' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm hover:text-primary transition-colors flex items-center gap-1 group">
                    {link.label}
                    <FiArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Opening Hours</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <FiClock className="text-primary flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">Mon - Fri</p>
                  <p>11:00 AM - 11:00 PM</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <FiClock className="text-secondary flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">Sat - Sun</p>
                  <p>10:00 AM - 12:00 AM</p>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-wider">Contact Info</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-primary flex-shrink-0 mt-0.5" />
                <span>123 Food Street, Connaught Place, New Delhi</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-primary flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-primary flex-shrink-0" />
                <span>info@savoria.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 py-5">
        <p className="text-center text-xs text-gray-500">
          &copy; {new Date().getFullYear()} Savoria Restaurant. All rights reserved. Crafted with passion.
        </p>
      </div>
    </footer>
  );
}
