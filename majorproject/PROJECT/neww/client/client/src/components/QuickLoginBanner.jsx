import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import Modal from './Modal';
import { Shield, UserCheck, User, Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react';

const ROLES = {
  Admin: { email: 'admin@manpower.com', icon: Shield, btn: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200' },
  Manager: { email: 'manager@manpower.com', icon: UserCheck, btn: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200' },
  Employee: { email: 'employee@manpower.com', icon: User, btn: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200' },
};

const QuickLoginBanner = () => {
  const { login } = useContext(AuthContext);

  const [target, setTarget] = useState(null); // role name being switched to
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const openSwitch = (role) => {
    setTarget(role);
    setPassword('');
    setError('');
    setShowPwd(false);
  };

  const closeSwitch = () => {
    setTarget(null);
    setPassword('');
    setError('');
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter the password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(ROLES[target].email, password);
      closeSwitch();
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-amber-200/70 rounded-2xl p-3.5 sm:p-4 mb-6 shadow-xs">
      <div className="flex flex-wrap gap-2 w-full">
        {Object.entries(ROLES).map(([role, cfg]) => {
          const Icon = cfg.icon;
          return (
            <button
              key={role}
              onClick={() => openSwitch(role)}
              className={`flex-1 md:flex-initial flex items-center justify-center space-x-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold transition shadow-2xs ${cfg.btn}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{role}</span>
            </button>
          );
        })}
      </div>

      <Modal isOpen={!!target} onClose={closeSwitch} title={target ? `Switch to ${target}` : ''}>
        <form onSubmit={handleConfirm} className="space-y-4">
          <p className="text-sm text-stone-600">
            Enter the password for <span className="font-semibold text-stone-800">{target && ROLES[target].email}</span> to switch to the {target} account.
          </p>

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                placeholder="Enter password"
                className="w-full pl-9 pr-10 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center space-x-2 text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-xs">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={closeSwitch}
              className="px-4 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl shadow-md shadow-amber-500/15 disabled:opacity-60 transition"
            >
              {loading ? 'Switching…' : `Switch to ${target}`}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default QuickLoginBanner;
