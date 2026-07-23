// Dashboard Controller - Aggregated data for dashboard
const { pool } = require("../config/db");
const ApiResponse = require("../utils/response");

// Main dashboard statistics
const getDashboardStats = async (req, res, next) => {
  try {
    // Core metrics
    const [activeConflicts] = await pool.execute(
      'SELECT COUNT(*) as count FROM Conflicts WHERE status = "Active"',
    );
    const [totalRefugees] = await pool.execute(
      "SELECT COUNT(*) as count FROM Refugees",
    );
    const [totalCamps] = await pool.execute(
      "SELECT COUNT(*) as count FROM Relief_Camps",
    );
    const [totalAid] = await pool.execute(
      "SELECT COALESCE(SUM(quantity), 0) as total FROM Aid_Distributions",
    );
    const [activeVolunteers] = await pool.execute(
      'SELECT COUNT(*) as count FROM Volunteers WHERE availability_status = "Available"',
    );
    const [pendingEmergencies] = await pool.execute(
      'SELECT COUNT(*) as count FROM Emergency_Requests WHERE status = "Pending"',
    );

    // Occupancy stats
    const [occupancy] = await pool.execute(
      `SELECT 
        SUM(capacity) as total_capacity,
        SUM(current_occupancy) as total_occupancy,
        ROUND((SUM(current_occupancy) / SUM(capacity)) * 100, 1) as occupancy_rate
       FROM Relief_Camps`,
    );

    // Critical alerts count
    const [criticalAlerts] = await pool.execute(
      `SELECT COUNT(*) as count FROM Emergency_Requests 
       WHERE urgency_level = "Critical" AND status = "Pending"`,
    );

    return ApiResponse.success(
      res,
      {
        activeConflicts: activeConflicts[0].count,
        totalRefugees: totalRefugees[0].count,
        totalCamps: totalCamps[0].count,
        totalAidDelivered: totalAid[0].total,
        activeVolunteers: activeVolunteers[0].count,
        pendingEmergencies: pendingEmergencies[0].count,
        totalCapacity: occupancy[0].total_capacity || 0,
        totalOccupancy: occupancy[0].total_occupancy || 0,
        occupancyRate: occupancy[0].occupancy_rate || 0,
        criticalAlerts: criticalAlerts[0].count,
      },
      "Dashboard statistics retrieved",
    );
  } catch (error) {
    next(error);
  }
};

// Active alerts for dashboard
const getAlerts = async (req, res, next) => {
  try {
    // Critical emergency requests
    const [emergencyAlerts] = await pool.execute(
      `SELECT e.*, c.name as camp_name
       FROM Emergency_Requests e
       JOIN Relief_Camps c ON e.camp_id = c.id
       WHERE e.urgency_level = "Critical" AND e.status = "Pending"
       ORDER BY e.request_date DESC
       LIMIT 5`,
    );

    // Camps with critical food supply
    const [foodAlerts] = await pool.execute(
      `SELECT name, location, food_supply_status, current_occupancy, capacity
       FROM Relief_Camps
       WHERE food_supply_status IN ("Critical", "None")
       ORDER BY current_occupancy DESC
       LIMIT 5`,
    );

    // Overcrowded camps (>90% capacity)
    const [overcrowdedAlerts] = await pool.execute(
      `SELECT name, location, capacity, current_occupancy,
        ROUND((current_occupancy / capacity) * 100, 1) as occupancy_rate
       FROM Relief_Camps
       WHERE (current_occupancy / capacity) > 0.9
       ORDER BY occupancy_rate DESC
       LIMIT 5`,
    );

    return ApiResponse.success(
      res,
      {
        emergencyAlerts,
        foodAlerts,
        overcrowdedAlerts,
      },
      "Dashboard alerts retrieved",
    );
  } catch (error) {
    next(error);
  }
};

// Recent activity feed
const getRecentActivity = async (req, res, next) => {
  try {
    // Recent emergency requests
    const [recentEmergencies] = await pool.execute(
      `SELECT e.id, e.request_type, e.urgency_level, e.status, e.request_date,
        c.name as camp_name, "emergency" as type
       FROM Emergency_Requests e
       JOIN Relief_Camps c ON e.camp_id = c.id
       ORDER BY e.request_date DESC
       LIMIT 5`,
    );

    // Recent aid distributions
    const [recentAid] = await pool.execute(
      `SELECT a.id, a.aid_type, a.quantity, a.distribution_date,
        c.name as camp_name, "aid" as type
       FROM Aid_Distributions a
       JOIN Relief_Camps c ON a.camp_id = c.id
       ORDER BY a.distribution_date DESC
       LIMIT 5`,
    );

    // Recent refugee registrations
    const [recentRefugees] = await pool.execute(
      `SELECT r.id, r.full_name, r.health_status, r.created_at,
        c.name as camp_name, "refugee" as type
       FROM Refugees r
       JOIN Relief_Camps c ON r.camp_id = c.id
       ORDER BY r.created_at DESC
       LIMIT 5`,
    );

    // Combine and sort by date
    const allActivity = [...recentEmergencies, ...recentAid, ...recentRefugees]
      .sort(
        (a, b) =>
          new Date(b.request_date || b.distribution_date || b.created_at) -
          new Date(a.request_date || a.distribution_date || a.created_at),
      )
      .slice(0, 10);

    return ApiResponse.success(res, allActivity, "Recent activity retrieved");
  } catch (error) {
    next(error);
  }
};

// Chart data for dashboard
const getChartData = async (req, res, next) => {
  try {
    // Conflict severity distribution
    const [conflictSeverity] = await pool.execute(
      "SELECT severity, COUNT(*) as count FROM Conflicts GROUP BY severity",
    );

    // Refugee distribution by camp
    const [refugeeByCamp] = await pool.execute(
      `SELECT c.name as camp_name, COUNT(r.id) as count
       FROM Relief_Camps c
       LEFT JOIN Refugees r ON c.id = r.camp_id
       GROUP BY c.id
       ORDER BY count DESC
       LIMIT 8`,
    );

    // Camp occupancy rates
    const [campOccupancy] = await pool.execute(
      `SELECT name as camp_name, 
        ROUND((current_occupancy / capacity) * 100, 1) as occupancy_rate
       FROM Relief_Camps
       ORDER BY occupancy_rate DESC
       LIMIT 8`,
    );

    // Emergency requests by urgency
    const [emergencyByUrgency] = await pool.execute(
      "SELECT urgency_level, COUNT(*) as count FROM Emergency_Requests GROUP BY urgency_level",
    );

    // Aid distribution over last 6 months
    const [aidTrend] = await pool.execute(
      `SELECT DATE_FORMAT(distribution_date, '%Y-%m') as month,
        SUM(quantity) as total
       FROM Aid_Distributions
       WHERE distribution_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY month
       ORDER BY month`,
    );

    // Refugee health status
    const [healthStatus] = await pool.execute(
      "SELECT health_status, COUNT(*) as count FROM Refugees GROUP BY health_status",
    );

    return ApiResponse.success(
      res,
      {
        conflictSeverity,
        refugeeByCamp,
        campOccupancy,
        emergencyByUrgency,
        aidTrend,
        healthStatus,
      },
      "Chart data retrieved",
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAlerts,
  getRecentActivity,
  getChartData,
};
