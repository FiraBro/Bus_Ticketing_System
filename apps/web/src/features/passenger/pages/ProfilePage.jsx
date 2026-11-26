import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { User, Mail, Shield, KeyRound, Check } from 'lucide-react';
import { authService } from '../../auth/services/authService';
import { Spinner } from '../../../components/ui/Spinner';

export function ProfilePage() {
  const { user, toast, updateUser } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const handleUpdateName = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast('Please enter a valid name', 'error');
      return;
    }
    updateUser({ name });
    toast('Profile name updated successfully!', 'success');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast('Please fill both current and new password fields', 'error');
      return;
    }
    setChangingPass(true);
    try {
      await authService.changePassword(oldPassword, newPassword);
      toast('Password changed successfully!', 'success');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile & Settings</h1>
        <p className="text-xs text-slate-500 mt-1">Manage your passenger credentials and account security.</p>
      </div>

      {/* Profile Info Card */}
      <form onSubmit={handleUpdateName} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Account Details</h3>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Email Address (Registered)</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm text-slate-500 cursor-not-allowed font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Account Role</label>
            <span className="inline-block px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-mono font-bold capitalize">
              {user?.role || 'passenger'}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
        >
          Save Changes
        </button>
      </form>

      {/* Change Password Card */}
      <form onSubmit={handleChangePassword} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <KeyRound size={16} className="text-blue-600" /> Change Password
        </h3>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Current Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">New Password</label>
            <input
              type="password"
              required
              placeholder="New password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={changingPass}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {changingPass ? <Spinner size={14} /> : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
