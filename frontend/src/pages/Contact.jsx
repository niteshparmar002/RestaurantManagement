import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend } from 'react-icons/fi';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message sent! We will get back to you soon.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="relative bg-dark py-20 text-center overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />
        <div className="relative z-10">
          <span className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3 block">Get in Touch</span>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white">Contact Us</h1>
          <div className="w-16 h-1 bg-gradient-to-r from-secondary to-secondary-light rounded-full mx-auto mt-5" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
          <div>
            <h2 className="text-2xl font-display font-bold text-dark mb-5">We'd Love to Hear From You</h2>
            <p className="text-gray-400 mb-10 leading-relaxed">
              Have questions about our menu, want to make a special reservation, or just want to say hello? Drop us a message!
            </p>

            <div className="space-y-6">
              {[
                { icon: FiMapPin, title: 'Address', text: '123 Food Street, Connaught Place, New Delhi - 110001', color: 'from-primary/10 to-emerald-50' },
                { icon: FiPhone, title: 'Phone', text: '+91 98765 43210', color: 'from-blue-500/10 to-blue-50' },
                { icon: FiMail, title: 'Email', text: 'info@savoria.com', color: 'from-secondary/10 to-amber-50' },
                { icon: FiClock, title: 'Hours', text: 'Mon-Fri: 11AM-11PM | Sat-Sun: 10AM-12AM', color: 'from-purple-500/10 to-purple-50' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <item.icon className="w-5 h-5 text-dark" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-dark text-sm">{item.title}</h3>
                    <p className="text-gray-400 text-sm mt-0.5">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-2xl overflow-hidden h-64 bg-gray-200 border border-gray-100">
              <iframe
                title="Restaurant Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3501.677!2d77.2195!3d28.6328!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjjCsDM3JzU4LjEiTiA3N8KwMTMnMTAuMiJF!5e0!3m2!1sen!2sin!4v1234567890"
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div>
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-lg p-9 border border-gray-100">
              <h2 className="text-2xl font-display font-bold text-dark mb-7">Send a Message</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Name *</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} required className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Email *</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Subject</label>
                  <input type="text" name="subject" value={form.subject} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Message *</label>
                  <textarea name="message" value={form.message} onChange={handleChange} rows={5} required className={inputClass} />
                </div>
              </div>
              <button
                type="submit"
                className="w-full mt-7 bg-gradient-to-r from-primary to-primary-dark text-white py-4 rounded-2xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-primary/25 flex items-center justify-center gap-2 btn-glow"
              >
                <FiSend /> Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
