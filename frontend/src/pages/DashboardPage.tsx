import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  RiAlertLine,
  RiUserHeartLine,
  RiHomeHeartLine,
  RiHandHeartLine,
  RiTeamLine,
  RiFirstAidKitLine,
  RiBarChartBoxLine,
  RiErrorWarningLine,
  RiTimeLine,
  RiCheckLine,
  RiArrowUpLine,
} from "react-icons/ri";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import StatCard from "../components/StatCard";
import { dashboardService } from "../services/entity.service";
import { DashboardStats, Alert } from "../types";
import {
  formatNumber,
  getSeverityColor,
  getUrgencyColor,
  formatDate,
} from "../utils";
import toast from "react-hot-toast";

const COLORS = [
  "#E63946",
  "#F4A261",
  "#E9C46A",
  "#2A9D8F",
  "#264653",
  "#8AB17D",
];

const DashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [alerts, setAlerts] = useState<Alert | null>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, alertsRes, chartsRes, activityRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getAlerts(),
        dashboardService.getChartData(),
        dashboardService.getRecentActivity(),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (alertsRes.success) setAlerts(alertsRes.data);
      if (chartsRes.success) setChartData(chartsRes.data);
      if (activityRes.success) setRecentActivity(activityRes.data);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-6 h-6 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title">Dashboard Overview</h1>
        <p className="section-subtitle">
          Real-time monitoring of relief operations worldwide
        </p>
      </div>

      {/* Emergency Alert Banner */}
      {stats && stats.criticalAlerts > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-emergency-red/10 border border-emergency-red/20 rounded-xl flex items-center gap-3"
        >
          <RiErrorWarningLine className="w-6 h-6 text-emergency-red flex-shrink-0" />
          <div>
            <p className="font-semibold text-emergency-red">
              {stats.criticalAlerts} Critical Emergency Requests Pending
            </p>
            <p className="text-sm text-emergency-red/80">
              Immediate action required for high-priority requests
            </p>
          </div>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard
          title="Active Conflicts"
          value={stats?.activeConflicts || 0}
          icon={RiAlertLine}
          color="red"
          delay={0}
        />
        <StatCard
          title="Total Refugees"
          value={stats?.totalRefugees || 0}
          icon={RiUserHeartLine}
          color="orange"
          delay={1}
        />
        <StatCard
          title="Relief Camps"
          value={stats?.totalCamps || 0}
          icon={RiHomeHeartLine}
          color="blue"
          delay={2}
        />
        <StatCard
          title="Aid Delivered"
          value={stats?.totalAidDelivered || 0}
          icon={RiHandHeartLine}
          color="green"
          subtitle="units"
          delay={3}
        />
        <StatCard
          title="Active Volunteers"
          value={stats?.activeVolunteers || 0}
          icon={RiTeamLine}
          color="purple"
          delay={4}
        />
        <StatCard
          title="Pending Emergencies"
          value={stats?.pendingEmergencies || 0}
          icon={RiFirstAidKitLine}
          color="red"
          delay={5}
        />
      </div>

      {/* Charts & Alerts Row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Conflict Severity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <h3 className="text-lg font-semibold text-navy-950 mb-4">
            Conflict Severity
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={chartData?.conflictSeverity || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="count"
                nameKey="severity"
              >
                {(chartData?.conflictSeverity || []).map(
                  (entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ),
                )}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {(chartData?.conflictSeverity || []).map(
              (entry: any, index: number) => (
                <div
                  key={entry.severity}
                  className="flex items-center gap-1 text-xs"
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-slate-600">
                    {entry.severity} ({entry.count})
                  </span>
                </div>
              ),
            )}
          </div>
        </motion.div>

        {/* Camp Occupancy Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <h3 className="text-lg font-semibold text-navy-950 mb-4">
            Camp Occupancy Rates
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData?.campOccupancy || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="camp_name"
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar
                dataKey="occupancy_rate"
                fill="#E63946"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Emergency Priority Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <h3 className="text-lg font-semibold text-navy-950 mb-4">
            Emergency Request Priority
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={chartData?.emergencyByUrgency || []}
              layout="vertical"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis
                dataKey="urgency_level"
                type="category"
                tick={{ fontSize: 12 }}
                width={80}
              />
              <Tooltip />
              <Bar dataKey="count" fill="#F4A261" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Alerts & Activity Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Active Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-navy-950">
              Active Alerts
            </h3>
            <span className="badge badge-critical">
              {alerts?.emergencyAlerts?.length || 0} Critical
            </span>
          </div>

          <div className="space-y-3">
            {alerts?.emergencyAlerts?.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100"
              >
                <div className="p-2 bg-emergency-red/10 rounded-lg flex-shrink-0">
                  <RiFirstAidKitLine className="w-4 h-4 text-emergency-red" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy-950 truncate">
                    {alert.request_type}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {alert.camp_name} - {alert.camp_location}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`badge ${getUrgencyColor(alert.urgency_level)}`}
                    >
                      {alert.urgency_level}
                    </span>
                    <span className="text-xs text-slate-400">
                      {alert.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {(!alerts?.emergencyAlerts ||
              alerts.emergencyAlerts.length === 0) && (
              <div className="text-center py-8 text-slate-400">
                <RiCheckLine className="w-8 h-8 mx-auto mb-2 text-success-green" />
                <p className="text-sm">No critical alerts at this time</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-navy-950">
              Recent Activity
            </h3>
            <RiTimeLine className="w-5 h-5 text-slate-400" />
          </div>

          <div className="space-y-3">
            {recentActivity.slice(0, 5).map((activity, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100"
              >
                <div
                  className={`p-2 rounded-lg flex-shrink-0 ${
                    activity.type === "emergency"
                      ? "bg-emergency-red/10"
                      : activity.type === "aid"
                        ? "bg-success-green/10"
                        : "bg-blue-50"
                  }`}
                >
                  {activity.type === "emergency" ? (
                    <RiFirstAidKitLine className="w-4 h-4 text-emergency-red" />
                  ) : activity.type === "aid" ? (
                    <RiHandHeartLine className="w-4 h-4 text-success-green" />
                  ) : (
                    <RiUserHeartLine className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy-950">
                    {activity.type === "emergency"
                      ? activity.request_type
                      : activity.type === "aid"
                        ? `${activity.aid_type} distributed`
                        : `${activity.full_name} registered`}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activity.camp_name}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {formatDate(
                      activity.request_date ||
                        activity.distribution_date ||
                        activity.created_at,
                    )}
                  </p>
                </div>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <p className="text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Aid Trend Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6"
      >
        <h3 className="text-lg font-semibold text-navy-950 mb-4">
          Aid Distribution Trend (Last 6 Months)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData?.aidTrend || []}>
            <defs>
              <linearGradient id="colorAid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2A9D8F" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2A9D8F" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#2A9D8F"
              fillOpacity={1}
              fill="url(#colorAid)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
