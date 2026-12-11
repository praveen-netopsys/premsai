import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/authStore';

export function AdminProfilePage() {
  const { user, updateUser } = useAuthStore();
  const isSuperAdmin = user?.roleCode === 'SUPER_ADMIN';

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const profileMutation = useMutation({
    mutationFn: async () => {
      const payload: { fullName: string; email?: string } = { fullName };
      if (isSuperAdmin && email && email !== user?.email) {
        payload.email = email;
      }
      return (await api.patch('/auth/profile', payload)).data;
    },
    onSuccess: (res) => {
      updateUser(res.data);
      toast.success('Profile updated successfully');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const passwordMutation = useMutation({
    mutationFn: async () => {
      if (newPassword !== confirmPassword) {
        throw new Error('New password and confirmation do not match');
      }
      return (await api.post('/auth/change-password', { currentPassword, newPassword })).data;
    },
    onSuccess: () => {
      toast.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="font-bold text-navy-800 text-lg">My Profile</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Update your display name and account password{isSuperAdmin ? ' (Super Admin can also update email)' : ''}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Account Details */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            profileMutation.mutate();
          }}
          className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="h-11 w-11 rounded-full bg-navy-700 text-white flex items-center justify-center font-bold">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
            <div>
              <p className="font-bold text-sm text-navy-800">{user?.fullName}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                <ShieldCheck className="h-3.5 w-3.5" /> {user?.roleName}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3.5 py-2">
              <User className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address {!isSuperAdmin && <span className="text-slate-400 font-normal">(Super Admin only)</span>}
            </label>
            <div
              className={`flex items-center gap-2 border rounded-xl px-3.5 py-2 ${
                isSuperAdmin ? 'border-slate-300 bg-white' : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="email"
                required
                disabled={!isSuperAdmin}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm bg-transparent focus:outline-none disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={profileMutation.isPending}
            className="w-full py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
          >
            {profileMutation.isPending ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Password Change */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            passwordMutation.mutate();
          }}
          className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4 h-fit"
        >
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-navy-800 flex items-center gap-2">
              <Lock className="h-4 w-4 text-teal-600" /> Change Password
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Minimum 8 characters required</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-teal-600"
            />
          </div>

          <button
            type="submit"
            disabled={passwordMutation.isPending}
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition"
          >
            {passwordMutation.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
