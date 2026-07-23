import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  RiShieldLine, 
  RiAlertLine, 
  RiHomeHeartLine, 
  RiUserHeartLine,
  RiHandHeartLine,
  RiTeamLine,
  RiArrowRightLine,
  RiBarChartBoxLine,
  RiGlobalLine
} from 'react-icons/ri';

const LandingPage = () => {
  const stats = [
    { label: 'Active Conflicts', value: '12+', icon: RiAlertLine },
    { label: 'Refugees Supported', value: '100M+', icon: RiUserHeartLine },
    { label: 'Relief Camps', value: '500+', icon: RiHomeHeartLine },
    { label: 'NGO Partners', value: '50+', icon: RiTeamLine },
  ];

  const features = [
    {
      icon: RiBarChartBoxLine,
      title: 'Real-time Monitoring',
      description: 'Track conflict zones, camp occupancy, and emergency requests in real-time with live dashboards.'
    },
    {
      icon: RiHandHeartLine,
      title: 'Aid Coordination',
      description: 'Manage food, medical, and shelter aid distribution across multiple conflict regions efficiently.'
    },
    {
      icon: RiTeamLine,
      title: 'Volunteer Management',
      description: 'Coordinate volunteers, assign tasks, and track availability across relief operations.'
    },
    {
      icon: RiGlobalLine,
      title: 'Multi-Region Support',
      description: 'Support operations across multiple countries and regions with localized data management.'
    }
  ];

  return (
    <div className="min-h-screen bg-navy-950">
      {/* Navbar */}
      <nav className="border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <RiShieldLine className="w-8 h-8 text-emergency-red" />
              <span className="text-white font-bold text-xl">ReliefMS</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="px-4 py-2 bg-emergency-red text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            {/* Emergency Alert Banner */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emergency-red/20 border border-emergency-red/30 rounded-full mb-8"
            >
              <div className="w-2 h-2 bg-emergency-red rounded-full animate-pulse" />
              <span className="text-emergency-red text-sm font-medium">Live Emergency Monitoring Active</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl lg:text-6xl font-bold text-white leading-tight"
            >
              War & Conflict{' '}
              <span className="text-emergency-red">Relief</span>{' '}
              Management System
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto"
            >
              A comprehensive emergency response coordination portal for government authorities, 
              NGOs, and volunteers to manage conflicts, refugees, relief camps, and aid distribution.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emergency-red text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Start Managing Relief
                <RiArrowRightLine className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-navy-800 text-white border border-navy-700 rounded-lg font-medium hover:bg-navy-700 transition-colors"
              >
                Sign In to Dashboard
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Preview */}
      <section className="border-y border-navy-800 bg-navy-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-8 h-8 text-emergency-red mx-auto mb-3" />
                <p className="text-3xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white">System Capabilities</h2>
            <p className="mt-4 text-slate-400">Everything needed for effective humanitarian coordination</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="p-6 bg-navy-900/50 border border-navy-800 rounded-xl hover:border-navy-700 transition-colors"
              >
                <feature.icon className="w-10 h-10 text-emergency-red mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Conflict Awareness */}
      <section className="py-20 border-t border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-navy-900/50 border border-navy-800 rounded-2xl p-8 lg:p-12">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-4">Conflict Awareness & Response</h2>
                <p className="text-slate-400 mb-6">
                  Our system tracks active conflicts worldwide, monitors affected populations, 
                  and coordinates relief efforts in real-time. From Ukraine to Gaza, Sudan to Myanmar, 
                  we ensure no crisis goes unmonitored.
                </p>
                <div className="flex flex-wrap gap-3">
                  {['Ukraine', 'Gaza', 'Sudan', 'DRC', 'Myanmar', 'Yemen'].map((region) => (
                    <span key={region} className="px-3 py-1 bg-emergency-red/20 text-emergency-red rounded-full text-sm font-medium">
                      {region}
                    </span>
                  ))}
                </div>
              </div>
              <div className="lg:w-1/3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-navy-950 rounded-xl text-center">
                    <p className="text-2xl font-bold text-emergency-red">12+</p>
                    <p className="text-xs text-slate-400 mt-1">Active Conflicts</p>
                  </div>
                  <div className="p-4 bg-navy-950 rounded-xl text-center">
                    <p className="text-2xl font-bold text-emergency-orange">20+</p>
                    <p className="text-xs text-slate-400 mt-1">Relief Camps</p>
                  </div>
                  <div className="p-4 bg-navy-950 rounded-xl text-center">
                    <p className="text-2xl font-bold text-success-green">35</p>
                    <p className="text-xs text-slate-400 mt-1">Refugees Registered</p>
                  </div>
                  <div className="p-4 bg-navy-950 rounded-xl text-center">
                    <p className="text-2xl font-bold text-blue-400">15</p>
                    <p className="text-xs text-slate-400 mt-1">Emergency Requests</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-navy-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <RiShieldLine className="w-6 h-6 text-emergency-red" />
              <span className="text-white font-bold">ReliefMS</span>
            </div>
            <p className="text-sm text-slate-500">
              War & Conflict Relief Management System. Government-grade emergency response platform.
            </p>
            <p className="text-sm text-slate-600">2026 All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
