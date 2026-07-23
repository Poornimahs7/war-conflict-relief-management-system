// Report Controller - Generates comprehensive reports
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');

// Summary report with all key metrics
const getSummary = async (req, res, next) => {
  try {
    const [activeConflicts] = await pool.execute(
      'SELECT COUNT(*) as count FROM Conflicts WHERE status = "Active"'
    );
    const [totalRefugees] = await pool.execute('SELECT COUNT(*) as count FROM Refugees');
    const [totalCamps] = await pool.execute('SELECT COUNT(*) as count FROM Relief_Camps');
    const [totalAid] = await pool.execute(
      'SELECT COALESCE(SUM(quantity), 0) as total FROM Aid_Distributions'
    );
    const [activeVolunteers] = await pool.execute(
      'SELECT COUNT(*) as count FROM Volunteers WHERE availability_status = "Available"'
    );
    const [pendingEmergencies] = await pool.execute(
      'SELECT COUNT(*) as count FROM Emergency_Requests WHERE status = "Pending"'
    );
    const [totalNGOs] = await pool.execute('SELECT COUNT(*) as count FROM NGOs');

    return ApiResponse.success(res, {
      activeConflicts: activeConflicts[0].count,
      totalRefugees: totalRefugees[0].count,
      totalCamps: totalCamps[0].count,
      totalAidDelivered: totalAid[0].total,
      activeVolunteers: activeVolunteers[0].count,
      pendingEmergencies: pendingEmergencies[0].count,
      totalNGOs: totalNGOs[0].count
    }, 'Summary report generated');
  } catch (error) {
    next(error);
  }
};

// Conflict report
const getConflictReport = async (req, res, next) => {
  try {
    const [conflicts] = await pool.execute(
      `SELECT c.*, 
        COUNT(DISTINCT rc.id) as camp_count,
        COUNT(DISTINCT r.id) as refugee_count
       FROM Conflicts c
       LEFT JOIN Relief_Camps rc ON c.id = rc.conflict_id
       LEFT JOIN Refugees r ON rc.id = r.camp_id
       GROUP BY c.id
       ORDER BY c.severity DESC, c.created_at DESC`
    );

    const [severityDistribution] = await pool.execute(
      'SELECT severity, COUNT(*) as count FROM Conflicts GROUP BY severity'
    );

    return ApiResponse.success(res, {
      conflicts,
      severityDistribution
    }, 'Conflict report generated');
  } catch (error) {
    next(error);
  }
};

// Camp report
const getCampReport = async (req, res, next) => {
  try {
    const [camps] = await pool.execute(
      `SELECT c.*, co.name as conflict_name,
        COUNT(DISTINCT r.id) as actual_refugees,
        ROUND((c.current_occupancy / c.capacity) * 100, 2) as occupancy_rate
       FROM Relief_Camps c
       LEFT JOIN Conflicts co ON c.conflict_id = co.id
       LEFT JOIN Refugees r ON c.id = r.camp_id
       GROUP BY c.id
       ORDER BY occupancy_rate DESC`
    );

    const [foodStatus] = await pool.execute(
      'SELECT food_supply_status, COUNT(*) as count FROM Relief_Camps GROUP BY food_supply_status'
    );

    return ApiResponse.success(res, {
      camps,
      foodStatus
    }, 'Camp report generated');
  } catch (error) {
    next(error);
  }
};

// Aid report
const getAidReport = async (req, res, next) => {
  try {
    const [aidByType] = await pool.execute(
      `SELECT aid_type, 
        COUNT(*) as distribution_count,
        SUM(quantity) as total_quantity,
        AVG(quantity) as avg_quantity
       FROM Aid_Distributions
       GROUP BY aid_type`
    );

    const [aidByCamp] = await pool.execute(
      `SELECT c.name as camp_name, c.location,
        COUNT(a.id) as distribution_count,
        SUM(a.quantity) as total_quantity
       FROM Aid_Distributions a
       JOIN Relief_Camps c ON a.camp_id = c.id
       GROUP BY c.id
       ORDER BY total_quantity DESC`
    );

    return ApiResponse.success(res, {
      aidByType,
      aidByCamp
    }, 'Aid report generated');
  } catch (error) {
    next(error);
  }
};

// Volunteer report
const getVolunteerReport = async (req, res, next) => {
  try {
    const [volunteers] = await pool.execute(
      `SELECT v.*, c.name as camp_name
       FROM Volunteers v
       LEFT JOIN Relief_Camps c ON v.assigned_camp = c.id
       ORDER BY v.availability_status, v.created_at DESC`
    );

    const [skillsBreakdown] = await pool.execute(
      'SELECT skills, COUNT(*) as count FROM Volunteers GROUP BY skills'
    );

    return ApiResponse.success(res, {
      volunteers,
      skillsBreakdown
    }, 'Volunteer report generated');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummary,
  getConflictReport,
  getCampReport,
  getAidReport,
  getVolunteerReport
};
