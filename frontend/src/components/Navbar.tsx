import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RiMenuLine, RiLogoutBoxLine, RiUserLine, RiNotification3Line } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar = ({ onMenuClick }: NavbarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <RiMenuLine className="w-5 h-5 text-navy-950" />
          </button>

          {/* Breadcrumb / Title */}
          <div className="hidden md:block">
            <h2 className="text-sm font-semibold text-navy-950">
              War & Conflict Relief Management System
            </h2>
            <p className="text-xs text-slate-500">Emergency Response Coordination Portal</p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Emergency Alert Badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emergency-red/10 border border-emergency-red/20 rounded-lg">
            <div className="w-2 h-2 bg-emergency-red rounded-full animate-pulse" />
            <span className="text-xs font-medium text-emergency-red">LIVE MONITORING</span>
          </div>

          {/* Notifications */}
          <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors relative">
            <RiNotification3Line className="w-5 h-5 text-slate-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-emergency-red rounded-full" />
          </button>

          {/* User Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-navy-950 rounded-full flex items-center justify-center">
                <RiUserLine className="w-4 h-4 text-white" />
              </div>
              <span className="hidden md:block text-sm font-medium text-navy-950">
                {user?.full_name?.split(' ')[0] || 'User'}
              </span>
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                <Link
                  to="/profile"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <RiUserLine className="w-4 h-4" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emergency-red hover:bg-red-50"
                >
                  <RiLogoutBoxLine className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
