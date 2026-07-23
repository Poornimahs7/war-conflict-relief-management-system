import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  RiDashboardLine, 
  RiAlertLine, 
  RiHomeHeartLine, 
  RiUserHeartLine, 
  RiHandHeartLine,
  RiTeamLine,
  RiBuildingLine,
  RiFirstAidKitLine,
  RiBarChartBoxLine,
  RiUserSettingsLine,
  RiMenuFoldLine,
  RiShieldLine
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: RiDashboardLine },
  { path: '/conflicts', label: 'Conflicts', icon: RiAlertLine },
  { path: '/camps', label: 'Relief Camps', icon: RiHomeHeartLine },
  { path: '/refugees', label: 'Refugees', icon: RiUserHeartLine },
  { path: '/aid', label: 'Aid Distribution', icon: RiHandHeartLine },
  { path: '/volunteers', label: 'Volunteers', icon: RiTeamLine },
  { path: '/ngos', label: 'NGOs', icon: RiBuildingLine },
  { path: '/emergency', label: 'Emergency Requests', icon: RiFirstAidKitLine },
  { path: '/reports', label: 'Reports', icon: RiBarChartBoxLine },
  { path: '/profile', label: 'Profile', icon: RiUserSettingsLine },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy-950 text-white h-screen sticky top-0 border-r border-navy-800">
        <SidebarContent user={user} location={location} onItemClick={() => {}} />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-50 w-64 bg-navy-950 text-white flex flex-col lg:hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-navy-800">
              <div className="flex items-center gap-2">
                <RiShieldLine className="w-6 h-6 text-emergency-red" />
                <span className="font-bold text-lg">ReliefMS</span>
              </div>
              <button onClick={onClose} className="p-1 hover:bg-navy-800 rounded">
                <RiMenuFoldLine className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent user={user} location={location} onItemClick={onClose} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

const SidebarContent = ({ user, location, onItemClick }: any) => (
  <>
    {/* Logo */}
    <div className="hidden lg:flex items-center gap-3 px-6 py-5 border-b border-navy-800">
      <div className="w-10 h-10 bg-emergency-red/20 rounded-lg flex items-center justify-center">
        <RiShieldLine className="w-6 h-6 text-emergency-red" />
      </div>
      <div>
        <h1 className="font-bold text-lg leading-tight">ReliefMS</h1>
        <p className="text-xs text-slate-400">War & Conflict Relief</p>
      </div>
    </div>

    {/* User Info */}
    <div className="px-6 py-4 border-b border-navy-800">
      <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Logged in as</p>
      <p className="font-medium text-sm truncate">{user?.full_name || 'User'}</p>
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-navy-800 text-slate-300 mt-1">
        {user?.role}
      </span>
    </div>

    {/* Navigation */}
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-emergency-red/20 text-white border-l-2 border-emergency-red'
                  : 'text-slate-400 hover:text-white hover:bg-navy-800'
              }`
            }
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-emergency-red' : ''}`} />
            {item.label}
          </NavLink>
        );
      })}
    </nav>

    {/* Footer */}
    <div className="px-6 py-4 border-t border-navy-800 text-xs text-slate-500">
      <p>War & Conflict Relief MS</p>
      <p>v1.0.0</p>
    </div>
  </>
);

export default Sidebar;
