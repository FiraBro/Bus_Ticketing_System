import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Bus } from 'lucide-react';
import { Spinner } from '../components/ui/Spinner';
import { sleep } from '../utils/helpers';

export function LoginPage() {
  const { login, toast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', role: 'passenger', name: '' });
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const DEMO_USERS = {
    passenger: { email: 'passenger@demo.com', name: 'Rahul Sharma', role: 'passenger' },
    operator: { email: 'operator@demo.com', name: 'Priya Patel', role: 'operator' },
    admin: { email: 'admin@demo.com', name: 'Admin User', role: 'admin' }
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      toast('Please fill all fields', 'error');
      return;
    }
    setLoading(true);
    await sleep(800);
    setLoading(false);
    const u = { ...DEMO_USERS[form.role], id: 'U' + Date.now() };
    login(u);
    toast(`Welcome back, ${u.name}!`, 'success');
    navigate(form.role === 'passenger' ? '/search' : '/dashboard');
  };

  const quickLogin = role => {
    const u = DEMO_USERS[role];
    login({ ...u, id: 'U' + Date.now() });
    toast(`Signed in as ${u.name}`, 'success');
    navigate(role === 'passenger' ? '/search' : '/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 absolute inset-0 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-10 w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Bus size={28} className="text-blue-600" />
            <span className="text-2xl font-bold text-blue-600 tracking-tight">RouteRider</span>
          </div>
          <p className="text-sm text-gray-400">{isRegister ? 'Create your account' : 'Sign in to your account'}</p>
        </div>
        
        <div className="flex gap-2 mb-5">
          {['passenger', 'operator', 'admin'].map(r => (
            <button key={r} onClick={() => setForm(f => ({ ...f, role: r }))} className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${form.role === r ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50'}`}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
        
        <div className="flex flex-col gap-3.5">
          {isRegister && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Full name</label>
              <input className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all" placeholder="Your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Email address</label>
            <input className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all" type="email" placeholder={`${form.role}@demo.com`} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Password</label>
            <input className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>
          <button onClick={handleSubmit} disabled={loading} className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors mt-1">
            {loading ? <Spinner size={18} /> : (isRegister ? 'Create account' : 'Sign in')}
          </button>
        </div>
        
        <div className="flex items-center gap-3 my-5 text-xs text-gray-400">
          <div className="flex-1 h-px bg-gray-200" />Quick demo logins<div className="flex-1 h-px bg-gray-200" />
        </div>
        <div className="flex gap-2">
          {['passenger', 'operator', 'admin'].map(r => (
            <button key={r} onClick={() => quickLogin(r)} className="flex-1 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-medium rounded-lg transition-colors">
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
        
        <p className="text-center mt-5 text-sm text-gray-400">
          {isRegister ? "Have an account?" : "Don't have an account?"}{' '}
          <span onClick={() => setIsRegister(!isRegister)} className="text-blue-600 cursor-pointer font-medium hover:underline">
            {isRegister ? 'Sign in' : 'Register'}
          </span>
        </p>
      </div>
    </div>
  );
}
