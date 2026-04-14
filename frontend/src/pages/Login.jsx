import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, registerUser, loading } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [regForm, setRegForm] = useState({
    username: '', email: '', password: '', password2: '', first_name: '', last_name: '', phone: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    const success = await login(loginForm);
    if (success) navigate('/');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const success = await registerUser(regForm);
    if (success) setIsRegister(false);
  };

  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-emerald-50/30 to-amber-50/20 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-9 animate-fade-in border border-gray-100">
        {/* Tab Toggle */}
        <div className="flex mb-8 bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setIsRegister(false)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              !isRegister ? 'bg-white shadow-sm text-primary' : 'text-gray-400'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setIsRegister(true)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              isRegister ? 'bg-white shadow-sm text-primary' : 'text-gray-400'
            }`}
          >
            Register
          </button>
        </div>

        {!isRegister ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="text-center mb-2">
              <h2 className="text-2xl font-display font-bold text-dark">Welcome Back</h2>
              <p className="text-gray-400 text-sm mt-1">Login to your account</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Username</label>
              <input type="text" value={loginForm.username} onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Password</label>
              <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required className={inputClass} />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 btn-glow"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="text-center mb-2">
              <h2 className="text-2xl font-display font-bold text-dark">Create Account</h2>
              <p className="text-gray-400 text-sm mt-1">Join us for a delicious experience</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">First Name</label>
                <input type="text" value={regForm.first_name} onChange={(e) => setRegForm({ ...regForm, first_name: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">Last Name</label>
                <input type="text" value={regForm.last_name} onChange={(e) => setRegForm({ ...regForm, last_name: e.target.value })} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Username *</label>
              <input type="text" value={regForm.username} onChange={(e) => setRegForm({ ...regForm, username: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Email *</label>
              <input type="email" value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Phone</label>
              <input type="tel" value={regForm.phone} onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Password *</label>
              <input type="password" value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Confirm Password *</label>
              <input type="password" value={regForm.password2} onChange={(e) => setRegForm({ ...regForm, password2: e.target.value })} required className={inputClass} />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 btn-glow"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
