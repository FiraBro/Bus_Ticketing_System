import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Bus, ArrowRight, ShieldCheck, Mail, Lock, User as UserIcon } from 'lucide-react';
import { Spinner } from '../../../components/ui/Spinner';
import { authService } from '../services/authService';

export function AuthPage() {
  const { login, toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const isRegisterInitial = location.pathname === '/register';
  const isForgotInitial = location.pathname === '/forgot-password';

  const [mode, setMode] = useState(
    isForgotInitial ? 'forgot' : isRegisterInitial ? 'register' : 'login'
  );
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'passenger' });
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const DEMO_CREDENTIALS = {
    passenger: { email: 'verified_ui@test.com', password: 'Password123!' },
    operator: { email: 'op_staff@test.com', password: 'OperatorPass123!' },
    admin: { email: 'admin_boss@test.com', password: 'AdminPassword123!' },
  };

  const handleAuth = async (e) => {
    if (e) e.preventDefault();

    if (mode === 'forgot') {
      if (!form.email) {
        toast('Please enter your email', 'error');
        return;
      }
      setLoading(true);
      try {
        const res = await authService.forgotPassword(form.email);
        setForgotSent(true);
        if (res.data?.resetToken) {
          setResetToken(res.data.resetToken);
        }
        toast(res.message || 'Reset token generated!', 'success');
      } catch (err) {
        toast(err.response?.data?.message || 'Failed to process request', 'error');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'reset') {
      if (!resetToken || !newPassword) {
        toast('Please enter token and new password', 'error');
        return;
      }
      setLoading(true);
      try {
        const res = await authService.resetPassword(resetToken, newPassword);
        const { user, accessToken } = res.data;
        login(user, accessToken);
        toast('Password reset successfully!', 'success');
        navigate('/search');
      } catch (err) {
        toast(err.response?.data?.message || 'Password reset failed', 'error');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!form.email || !form.password) {
      toast('Please enter both email and password', 'error');
      return;
    }

    if (mode === 'register' && !form.name) {
      toast('Please enter your full name', 'error');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await authService.register({
          name: form.name,
          email: form.email,
          password: form.password,
        });
        toast('Registration successful! Signing you in...', 'success');
      }

      const res = await authService.login({
        email: form.email,
        password: form.password,
      });

      const { user, accessToken } = res.data;
      login(user, accessToken);
      toast(`Welcome back, ${user.name}!`, 'success');

      const redirectPath = location.state?.from || (user.role === 'passenger' ? '/search' : '/dashboard');
      navigate(redirectPath);
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed. Please check your credentials.';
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
    setMode('login');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 text-blue-700 mb-3">
            <Bus size={28} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">RouteRider</h2>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'login'
              ? 'Sign in to access your passenger portal'
              : mode === 'register'
              ? 'Create a new passenger account'
              : mode === 'forgot'
              ? 'Reset your password'
              : 'Enter new password'}
          </p>
        </div>

        {mode !== 'forgot' && mode !== 'reset' && (
          <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon size={16} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Alice Passenger"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 transition-all"
                />
              </div>
            </div>
          )}

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  placeholder="user@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 transition-all"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 transition-all"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Reset Token
                </label>
                <input
                  type="text"
                  required
                  placeholder="Paste reset token here"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="New strong password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 transition-all"
                />
              </div>
            </>
          )}

          {mode === 'forgot' && forgotSent && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
              <p className="font-semibold mb-1">Reset token created!</p>
              {resetToken ? (
                <div>
                  <p className="mb-2 break-all font-mono text-[11px] bg-white p-2 rounded border border-emerald-300">
                    {resetToken}
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode('reset')}
                    className="text-blue-700 font-semibold underline cursor-pointer"
                  >
                    Click here to enter new password now →
                  </button>
                </div>
              ) : (
                <p>Please check your email for the password reset instructions.</p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors mt-2 cursor-pointer shadow-md shadow-blue-700/20"
          >
            {loading ? (
              <Spinner size={18} />
            ) : mode === 'login' ? (
              <>Sign In <ArrowRight size={16} /></>
            ) : mode === 'register' ? (
              <>Create Passenger Account <ArrowRight size={16} /></>
            ) : mode === 'forgot' ? (
              'Generate Password Reset Token'
            ) : (
              'Set New Password'
            )}
          </button>
        </form>

        {mode === 'forgot' && (
          <div className="text-center mt-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setForgotSent(false);
              }}
              className="text-xs text-blue-700 font-medium hover:underline"
            >
              ← Back to Sign In
            </button>
          </div>
        )}

        {mode === 'login' && (
          <>
            <div className="flex items-center gap-3 my-6 text-xs text-slate-400">
              <div className="flex-1 h-px bg-slate-200" />
              Quick Demo Roles
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['passenger', 'operator', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => quickFill(r)}
                  className="py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors capitalize cursor-pointer text-center"
                >
                  {r}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
