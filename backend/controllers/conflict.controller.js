// Conflict Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

// Get all conflicts with filtering, search, and pagination
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, severity, status, country, region } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR region LIKE ? OR country LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (severity) {
      whereClause += ' AND severity = ?';
      params.push(severity);
    }
    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }
    if (country) {
      whereClause += ' AND country = ?';
      params.push(country);
    }
    if (region) {
      whereClause += ' AND region = ?';
      params.push(region);
    }

    // Get total count
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM Conflicts ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // Get conflicts
    const [conflicts] = await pool.execute(
      `SELECT c.*, 
        (SELECT COUNT(*) FROM Relief_Camps WHERE conflict_id = c.id) as camp_count
       FROM Conflicts c 
       ${whereClause} 
       ORDER BY c.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(
      res,
      conflicts,
      getPaginationMeta(total, page, limit),
      'Conflicts retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

// Get conflict by ID
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [conflicts] = await pool.execute(
      `SELECT c.*, 
        (SELECT COUNT(*) FROM Relief_Camps WHERE conflict_id = c.id) as camp_count,
        (SELECT COUNT(*) FROM Refugees r JOIN Relief_Camps rc ON r.camp_id = rc.id WHERE rc.conflict_id = c.id) as refugee_count
       FROM Conflicts c WHERE c.id = ?`,
      [id]
    );

    if (conflicts.length === 0) {
      return ApiResponse.error(res, 'Conflict not found', 404);
    }

    return ApiResponse.success(res, conflicts[0], 'Conflict retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// Create conflict
const create = async (req, res, next) => {
  try {
    const { name, region, country, start_date, end_date, severity, status, affected_population } = req.body;

    // Validate end_date >= start_date
    if (end_date && new Date(end_date) < new Date(start_date)) {
      return ApiResponse.error(res, 'End date must be after start date', 400);
    }

    const [result] = await pool.execute(
      'INSERT INTO Conflicts (name, region, country, start_date, end_date, severity, status, affected_population) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, region, country, start_date, end_date || null, severity, status, affected_population]
    );

    const [conflicts] = await pool.execute('SELECT * FROM Conflicts WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, conflicts[0], 'Conflict created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// Update conflict
const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Validate end_date >= start_date
    if (updates.end_date && updates.start_date && new Date(updates.end_date) < new Date(updates.start_date)) {
      return ApiResponse.error(res, 'End date must be after start date', 400);
    }

    const fields = [];
    const values = [];

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updates[key]);
      }
    });

    if (fields.length === 0) {
      return ApiResponse.error(res, 'No fields to update', 400);
    }

    values.push(id);
    await pool.execute(`UPDATE Conflicts SET ${fields.join(', ')} WHERE id = ?`, values);

    const [conflicts] = await pool.execute('SELECT * FROM Conflicts WHERE id = ?', [id]);
    return ApiResponse.success(res, conflicts[0], 'Conflict updated successfully');
  } catch (error) {
    next(error);
  }
};

// Delete conflict
const deleteConflict = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Conflicts WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'Conflict deleted successfully');
  } catch (error) {
    next(error);
  }
};

// Get conflict statistics
const getStats = async (req, res, next) => {
  try {
    const [severityStats] = await pool.execute(
      'SELECT severity, COUNT(*) as count FROM Conflicts GROUP BY severity'
    );
    const [statusStats] = await pool.execute(
      'SELECT status, COUNT(*) as count FROM Conflicts GROUP BY status'
    );
    const [totalAffected] = await pool.execute(
      'SELECT SUM(affected_population) as total FROM Conflicts WHERE status = "Active"'
    );

    return ApiResponse.success(res, {
      bySeverity: severityStats,
      byStatus: statusStats,
      totalAffected: totalAffected[0].total || 0
    }, 'Conflict statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, delete: deleteConflict, getStats };
