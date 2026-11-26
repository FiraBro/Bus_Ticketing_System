import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Bus } from 'lucide-react';
import { Spinner } from '../components/ui/Spinner';
import { authApi } from '../api/auth';

export function LoginPage() {
  const { login, toast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', role: 'passenger', name: '' });
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const DEMO_CREDENTIALS = {
    passenger: { email: 'alice@test.com', password: 'Password123!' },
    operator: { email: 'op_staff@test.com', password: 'OperatorPass123!' },
    admin: { email: 'admin_boss@test.com', password: 'AdminPassword123!' },
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!form.email || !form.password) {
      toast('Please fill all fields', 'error');
      return;
    }
    if (isRegister && !form.name) {
      toast('Please enter your full name', 'error');
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await authApi.register({
          name: form.name,
          email: form.email,
          password: form.password,
        });
        toast('Account created! Logging in...', 'success');
      }

      const res = await authApi.login({
        email: form.email,
        password: form.password,
      });

      const { user, accessToken } = res.data;
      login(user, accessToken);
      toast(`Welcome, ${user.name}!`, 'success');
      navigate(user.role === 'passenger' ? '/search' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed. Please check credentials.';
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (role) => {
    const cred = DEMO_CREDENTIALS[role];
    setForm((f) => ({
      ...f,
      email: cred.email,
      password: cred.password,
      role,
    }));
    setIsRegister(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 absolute inset-0 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-10 w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Bus size={28} className="text-blue-600" />
            <span className="text-2xl font-bold text-blue-600 tracking-tight">RouteRider</span>
          </div>
          <p className="text-sm text-gray-400">{isRegister ? 'Create your passenger account' : 'Sign in with your credentials'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {isRegister && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Full name</label>
              <input
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all"
                placeholder="Alice Passenger"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Email address</label>
            <input
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all"
              type="email"
              placeholder="user@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Password</label>
            <input
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors mt-1 cursor-pointer"
          >
            {loading ? <Spinner size={18} /> : (isRegister ? 'Create account' : 'Sign in')}
          </button>
        </form>
        
        <div className="flex items-center gap-3 my-5 text-xs text-gray-400">
          <div className="flex-1 h-px bg-gray-200" />Quick Fill Demo Roles<div className="flex-1 h-px bg-gray-200" />
        </div>
        <div className="flex gap-2">
          {['passenger', 'operator', 'admin'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => quickFill(r)}
              className="flex-1 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-medium rounded-lg transition-colors capitalize cursor-pointer"
            >
              {r}
            </button>
          ))}
        </div>
        
        <p className="text-center mt-5 text-sm text-gray-400">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-blue-600 cursor-pointer font-medium hover:underline bg-transparent border-none p-0 inline"
          >
            {isRegister ? 'Sign in' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}
