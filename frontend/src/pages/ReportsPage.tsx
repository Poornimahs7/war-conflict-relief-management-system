import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  RiBarChartBoxLine,
  RiAlertLine,
  RiHomeHeartLine,
  RiHandHeartLine,
  RiTeamLine,
  RiBuildingLine,
  RiFileDownloadLine,
  RiCheckLine,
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
} from "recharts";
import { reportService } from "../services/entity.service";
import { formatNumber } from "../utils";
import toast from "react-hot-toast";

const COLORS = [
  "#E63946",
  "#F4A261",
  "#E9C46A",
  "#2A9D8F",
  "#264653",
  "#8AB17D",
  "#9fb3c8",
];

const ReportsPage = () => {
  const [summary, setSummary] = useState<any>(null);
  const [conflictReport, setConflictReport] = useState<any>(null);
  const [campReport, setCampReport] = useState<any>(null);
  const [aidReport, setAidReport] = useState<any>(null);
  const [volunteerReport, setVolunteerReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("summary");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [sumRes, confRes, campRes, aidRes, volRes] = await Promise.all([
        reportService.getSummary(),
        reportService.getConflictReport(),
        reportService.getCampReport(),
        reportService.getAidReport(),
        reportService.getVolunteerReport(),
      ]);

      if (sumRes.success) setSummary(sumRes.data);
      if (confRes.success) setConflictReport(confRes.data);
      if (campRes.success) setCampReport(campRes.data);
      if (aidRes.success) setAidReport(aidRes.data);
      if (volRes.success) setVolunteerReport(volRes.data);
    } catch (error) {
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "summary", label: "Summary", icon: RiBarChartBoxLine },
    { id: "conflicts", label: "Conflicts", icon: RiAlertLine },
    { id: "camps", label: "Camps", icon: RiHomeHeartLine },
    { id: "aid", label: "Aid", icon: RiHandHeartLine },
    { id: "volunteers", label: "Volunteers", icon: RiTeamLine },
  ];

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-6 h-6 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
          Loading reports...
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Reports & Analytics</h1>
        <p className="section-subtitle">
          Comprehensive analysis of relief operations
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-navy-950 text-white border-b-2 border-emergency-red"
                : "text-slate-500 hover:text-navy-950 hover:bg-slate-50"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Summary Tab */}
      {activeTab === "summary" && summary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Active Conflicts",
                value: summary.activeConflicts,
                icon: RiAlertLine,
                color: "text-emergency-red",
              },
              {
                label: "Total Refugees",
                value: summary.totalRefugees,
                icon: RiHomeHeartLine,
                color: "text-emergency-orange",
              },
              {
                label: "Relief Camps",
                value: summary.totalCamps,
                icon: RiHomeHeartLine,
                color: "text-blue-600",
              },
              {
                label: "Aid Delivered",
                value: summary.totalAidDelivered,
                icon: RiHandHeartLine,
                color: "text-success-green",
              },
              {
                label: "Active Volunteers",
                value: summary.activeVolunteers,
                icon: RiTeamLine,
                color: "text-purple-600",
              },
              {
                label: "Pending Emergencies",
                value: summary.pendingEmergencies,
                icon: RiAlertLine,
                color: "text-emergency-red",
              },
              {
                label: "Total NGOs",
                value: summary.totalNGOs,
                icon: RiBuildingLine,
                color: "text-navy-600",
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
              >
                <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
                <p className="text-2xl font-bold text-navy-950">
                  {formatNumber(stat.value)}
                </p>
                <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Conflicts Tab */}
      {activeTab === "conflicts" && conflictReport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-navy-950 mb-4">
              Conflict Severity Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={conflictReport.severityDistribution || []}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  nameKey="severity"
                  label
                >
                  {(conflictReport.severityDistribution || []).map(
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
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-navy-950">
                Detailed Conflict Report
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Conflict
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Severity
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Camps
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Refugees
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(conflictReport.conflicts || []).map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-navy-950">{c.name}</p>
                        <p className="text-xs text-slate-500">
                          {c.region}, {c.country}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge ${c.severity === "Critical" ? "badge-critical" : c.severity === "High" ? "badge-high" : "badge-medium"}`}
                        >
                          {c.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge ${c.status === "Active" ? "badge-success" : "badge-pending"}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">{c.camp_count || 0}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatNumber(c.refugee_count || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Camps Tab */}
      {activeTab === "camps" && campReport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-navy-950 mb-4">
              Food Supply Status
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={campReport.foodStatus || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="food_supply_status" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#F4A261" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-navy-950">
                Camp Occupancy Report
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Camp
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Conflict
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Capacity
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Occupancy
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(campReport.camps || []).map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-navy-950">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.location}</p>
                      </td>
                      <td className="px-4 py-3 text-sm">{c.conflict_name}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatNumber(c.capacity)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {formatNumber(c.actual_refugees)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-navy-500 rounded-full"
                              style={{
                                width: `${Math.min(c.occupancy_rate, 100)}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium">
                            {c.occupancy_rate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Aid Tab */}
      {activeTab === "aid" && aidReport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-navy-950 mb-4">
                Aid by Type
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={aidReport.aidByType || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="aid_type"
                    tick={{ fontSize: 11 }}
                    angle={-30}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="total_quantity"
                    fill="#2A9D8F"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-navy-950 mb-4">
                Aid by Camp
              </h3>
              <div className="space-y-3">
                {(aidReport.aidByCamp || []).slice(0, 5).map((camp: any) => (
                  <div
                    key={camp.camp_name}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-sm text-navy-950">
                        {camp.camp_name}
                      </p>
                      <p className="text-xs text-slate-500">{camp.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm text-navy-950">
                        {formatNumber(camp.total_quantity)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {camp.distribution_count} distributions
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Volunteers Tab */}
      {activeTab === "volunteers" && volunteerReport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-navy-950 mb-4">
              Skills Breakdown
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(volunteerReport.skillsBreakdown || []).map((skill: any) => (
                <div
                  key={skill.skills}
                  className="p-4 bg-slate-50 rounded-lg border border-slate-100"
                >
                  <p className="text-sm font-medium text-navy-950">
                    {skill.skills}
                  </p>
                  <p className="text-2xl font-bold text-navy-950 mt-1">
                    {skill.count}
                  </p>
                  <p className="text-xs text-slate-500">volunteers</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-navy-950">
                Volunteer Assignments
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Skills
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Assigned Camp
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(volunteerReport.volunteers || []).map((v: any) => (
                    <tr key={v.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-navy-950">
                        {v.full_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {v.skills}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge ${v.availability_status === "Available" ? "badge-success" : v.availability_status === "Busy" ? "badge-high" : "badge-pending"}`}
                        >
                          {v.availability_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {v.camp_name || "Unassigned"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ReportsPage;
