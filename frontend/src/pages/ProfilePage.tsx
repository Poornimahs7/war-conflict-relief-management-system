import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RiUserLine, RiMailLine, RiShieldLine, RiCalendarLine, RiEditLine, RiSaveLine } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import { formatDateTime } from '../utils';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, login } = useAuth();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.full_name) setFullName(user.full_name);
  }, [user]);

  const handleSave = async () => {
    try {
      setLoading(true);
      const response = await authService.updateProfile({ full_name: fullName });
      if (response.success) {
        const token = localStorage.getItem('token') || '';
        login(token, response.data);
        toast.success('Profile updated successfully');
        setEditing(false);
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const roleColors: Record<string, string> = {
    'Admin': 'bg-emergency-red/10 text-emergency-red border-emergency-red/20',
    'NGO Staff': 'bg-blue-50 text-blue-600 border-blue-200',
    'Volunteer': 'bg-success-green/10 text-success-green border-success-green/20'
  };

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">My Profile</h1>
        <p className="section-subtitle">Manage your account information</p>
      </div>

      <div className="max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-navy-950 p-8 text-center">
            <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-white/20">
              <RiUserLine className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">{user?.full_name}</h2>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border mt-2 ${roleColors[user?.role || ''] || 'bg-slate-100 text-slate-600'}`}>
              {user?.role}
            </span>
          </div>

          {/* Details */}
          <div className="p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <RiUserLine className="w-4 h-4 text-slate-400" />
                  Full Name
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <p className="text-navy-950 font-medium">{user?.full_name}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <RiMailLine className="w-4 h-4 text-slate-400" />
                  Email Address
                </label>
                <p className="text-navy-950">{user?.email}</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <RiShieldLine className="w-4 h-4 text-slate-400" />
                  Role
                </label>
                <p className="text-navy-950">{user?.role}</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <RiCalendarLine className="w-4 h-4 text-slate-400" />
                  Member Since
                </label>
                <p className="text-navy-950">{formatDateTime(user?.created_at || '')}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              {editing ? (
                <>
                  <button onClick={() => { setEditing(false); setFullName(user?.full_name || ''); }} className="btn-secondary">
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={loading} className="btn-primary inline-flex items-center gap-2">
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <RiSaveLine className="w-4 h-4" />
                    )}
                    Save Changes
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-primary inline-flex items-center gap-2">
                  <RiEditLine className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Role Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <h3 className="text-lg font-semibold text-navy-950 mb-4">Role Permissions</h3>
          <div className="space-y-3">
            {user?.role === 'Admin' && (
              <>
                <div className="flex items-center gap-3 p-3 bg-success-green/5 rounded-lg">
                  <div className="w-2 h-2 bg-success-green rounded-full" />
                  <p className="text-sm text-slate-700">Full system access - can create, edit, and delete all records</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-success-green/5 rounded-lg">
                  <div className="w-2 h-2 bg-success-green rounded-full" />
                  <p className="text-sm text-slate-700">User management - can register new users and assign roles</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-success-green/5 rounded-lg">
                  <div className="w-2 h-2 bg-success-green rounded-full" />
                  <p className="text-sm text-slate-700">Report generation - access to all analytics and summaries</p>
                </div>
              </>
            )}
            {user?.role === 'NGO Staff' && (
              <>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <p className="text-sm text-slate-700">Can manage camps, refugees, aid distribution, and volunteers</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <p className="text-sm text-slate-700">Can create and manage emergency requests</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-2 h-2 bg-slate-400 rounded-full" />
                  <p className="text-sm text-slate-500">Cannot delete conflicts or manage system users</p>
                </div>
              </>
            )}
            {user?.role === 'Volunteer' && (
              <>
                <div className="flex items-center gap-3 p-3 bg-emergency-yellow/10 rounded-lg">
                  <div className="w-2 h-2 bg-emergency-yellow rounded-full" />
                  <p className="text-sm text-slate-700">Can register refugees and create emergency requests</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-emergency-yellow/10 rounded-lg">
                  <div className="w-2 h-2 bg-emergency-yellow rounded-full" />
                  <p className="text-sm text-slate-700">Can update own volunteer profile</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-2 h-2 bg-slate-400 rounded-full" />
                  <p className="text-sm text-slate-500">Cannot delete records or manage other users</p>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;
