import { motion } from 'framer-motion';
import { IconType } from 'react-icons';
import { formatNumber } from '../utils';

interface StatCardProps {
  title: string;
  value: number;
  icon: IconType;
  color: 'red' | 'orange' | 'green' | 'blue' | 'purple';
  subtitle?: string;
  trend?: number;
  delay?: number;
}

const colorMap = {
  red: { bg: 'bg-emergency-red/10', icon: 'text-emergency-red', border: 'border-emergency-red/20' },
  orange: { bg: 'bg-emergency-orange/10', icon: 'text-orange-600', border: 'border-emergency-orange/20' },
  green: { bg: 'bg-success-green/10', icon: 'text-success-green', border: 'border-success-green/20' },
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-200' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-200' },
};

const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, delay = 0 }: StatCardProps) => {
  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1 }}
      className="stat-card"
    >
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-xl ${colors.bg} ${colors.border} border`}>
          <Icon className={`w-5 h-5 ${colors.icon}`} />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium ${trend >= 0 ? 'text-success-green' : 'text-emergency-red'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-2xl font-bold text-navy-950">{formatNumber(value)}</h3>
        <p className="text-sm text-slate-500 mt-1">{title}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </motion.div>
  );
};

export default StatCard;
