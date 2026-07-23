// Emergency Request Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, urgency_level, status, camp_id } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (e.request_type LIKE ? OR e.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (urgency_level) {
      whereClause += ' AND e.urgency_level = ?';
      params.push(urgency_level);
    }
    if (status) {
      whereClause += ' AND e.status = ?';
      params.push(status);
    }
    if (camp_id) {
      whereClause += ' AND e.camp_id = ?';
      params.push(camp_id);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM Emergency_Requests e ${whereClause}`, params
    );
    const total = countResult[0].total;

    const [requests] = await pool.execute(
      `SELECT e.*, c.name as camp_name, c.location as camp_location
       FROM Emergency_Requests e
       LEFT JOIN Relief_Camps c ON e.camp_id = c.id
       ${whereClause}
       ORDER BY 
         CASE e.urgency_level 
           WHEN 'Critical' THEN 1 
           WHEN 'High' THEN 2 
           WHEN 'Medium' THEN 3 
           WHEN 'Low' THEN 4 
         END,
         e.request_date DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(res, requests, getPaginationMeta(total, page, limit), 'Emergency requests retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getHighPriority = async (req, res, next) => {
  try {
    const [requests] = await pool.execute(
      `SELECT e.*, c.name as camp_name, c.location as camp_location
       FROM Emergency_Requests e
       LEFT JOIN Relief_Camps c ON e.camp_id = c.id
       WHERE e.urgency_level IN ('Critical', 'High') AND e.status != 'Resolved'
       ORDER BY e.request_date DESC`
    );

    return ApiResponse.success(res, requests, 'High priority emergency requests retrieved');
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [requests] = await pool.execute(
      `SELECT e.*, c.name as camp_name, c.location as camp_location
       FROM Emergency_Requests e
       LEFT JOIN Relief_Camps c ON e.camp_id = c.id
       WHERE e.id = ?`, [id]
    );

    if (requests.length === 0) {
      return ApiResponse.error(res, 'Emergency request not found', 404);
    }

    return ApiResponse.success(res, requests[0], 'Emergency request retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { request_type, urgency_level, description, request_date, status, camp_id } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO Emergency_Requests (request_type, urgency_level, description, request_date, status, camp_id) VALUES (?, ?, ?, ?, ?, ?)',
      [request_type, urgency_level, description, request_date, status, camp_id]
    );

    const [requests] = await pool.execute('SELECT * FROM Emergency_Requests WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, requests[0], 'Emergency request created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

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
    await pool.execute(`UPDATE Emergency_Requests SET ${fields.join(', ')} WHERE id = ?`, values);

    const [requests] = await pool.execute('SELECT * FROM Emergency_Requests WHERE id = ?', [id]);
    return ApiResponse.success(res, requests[0], 'Emergency request updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteEmergency = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Emergency_Requests WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'Emergency request deleted successfully');
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [totalRequests] = await pool.execute('SELECT COUNT(*) as count FROM Emergency_Requests');
    const [urgencyStats] = await pool.execute('SELECT urgency_level, COUNT(*) as count FROM Emergency_Requests GROUP BY urgency_level');
    const [statusStats] = await pool.execute('SELECT status, COUNT(*) as count FROM Emergency_Requests GROUP BY status');
    const [pendingCritical] = await pool.execute(
      'SELECT COUNT(*) as count FROM Emergency_Requests WHERE urgency_level = "Critical" AND status = "Pending"'
    );

    return ApiResponse.success(res, {
      totalRequests: totalRequests[0].count,
      byUrgency: urgencyStats,
      byStatus: statusStats,
      pendingCritical: pendingCritical[0].count
    }, 'Emergency request statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getHighPriority, getById, create, update, delete: deleteEmergency, getStats };
