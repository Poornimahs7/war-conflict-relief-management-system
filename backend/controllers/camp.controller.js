// Relief Camp Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, conflict_id, food_supply_status } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (c.name LIKE ? OR c.location LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (conflict_id) {
      whereClause += ' AND c.conflict_id = ?';
      params.push(conflict_id);
    }
    if (food_supply_status) {
      whereClause += ' AND c.food_supply_status = ?';
      params.push(food_supply_status);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM Relief_Camps c ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const [camps] = await pool.execute(
      `SELECT c.*, co.name as conflict_name, co.severity as conflict_severity,
        ROUND((c.current_occupancy / c.capacity) * 100, 2) as occupancy_percentage
       FROM Relief_Camps c
       LEFT JOIN Conflicts co ON c.conflict_id = co.id
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(res, camps, getPaginationMeta(total, page, limit), 'Camps retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [camps] = await pool.execute(
      `SELECT c.*, co.name as conflict_name, co.severity as conflict_severity,
        ROUND((c.current_occupancy / c.capacity) * 100, 2) as occupancy_percentage
       FROM Relief_Camps c
       LEFT JOIN Conflicts co ON c.conflict_id = co.id
       WHERE c.id = ?`,
      [id]
    );

    if (camps.length === 0) {
      return ApiResponse.error(res, 'Camp not found', 404);
    }

    return ApiResponse.success(res, camps[0], 'Camp retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, location, capacity, current_occupancy, medical_support, food_supply_status, conflict_id } = req.body;

    // Validate occupancy <= capacity
    if (current_occupancy && current_occupancy > capacity) {
      return ApiResponse.error(res, 'Current occupancy cannot exceed capacity', 400);
    }

    const [result] = await pool.execute(
      'INSERT INTO Relief_Camps (name, location, capacity, current_occupancy, medical_support, food_supply_status, conflict_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, location, capacity, current_occupancy || 0, medical_support || false, food_supply_status, conflict_id]
    );

    const [camps] = await pool.execute('SELECT * FROM Relief_Camps WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, camps[0], 'Camp created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Get current camp to validate occupancy
    if (updates.current_occupancy !== undefined || updates.capacity !== undefined) {
      const [currentCamp] = await pool.execute('SELECT capacity, current_occupancy FROM Relief_Camps WHERE id = ?', [id]);
      if (currentCamp.length > 0) {
        const newOccupancy = updates.current_occupancy !== undefined ? updates.current_occupancy : currentCamp[0].current_occupancy;
        const newCapacity = updates.capacity !== undefined ? updates.capacity : currentCamp[0].capacity;
        if (newOccupancy > newCapacity) {
          return ApiResponse.error(res, 'Current occupancy cannot exceed capacity', 400);
        }
      }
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
    await pool.execute(`UPDATE Relief_Camps SET ${fields.join(', ')} WHERE id = ?`, values);

    const [camps] = await pool.execute('SELECT * FROM Relief_Camps WHERE id = ?', [id]);
    return ApiResponse.success(res, camps[0], 'Camp updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteCamp = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Relief_Camps WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'Camp deleted successfully');
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [totalCamps] = await pool.execute('SELECT COUNT(*) as count FROM Relief_Camps');
    const [totalCapacity] = await pool.execute('SELECT SUM(capacity) as total FROM Relief_Camps');
    const [totalOccupancy] = await pool.execute('SELECT SUM(current_occupancy) as total FROM Relief_Camps');
    const [foodStatus] = await pool.execute('SELECT food_supply_status, COUNT(*) as count FROM Relief_Camps GROUP BY food_supply_status');
    const [medicalSupport] = await pool.execute('SELECT medical_support, COUNT(*) as count FROM Relief_Camps GROUP BY medical_support');

    return ApiResponse.success(res, {
      totalCamps: totalCamps[0].count,
      totalCapacity: totalCapacity[0].total || 0,
      totalOccupancy: totalOccupancy[0].total || 0,
      occupancyRate: totalCapacity[0].total > 0 ? Math.round((totalOccupancy[0].total / totalCapacity[0].total) * 100) : 0,
      foodStatus,
      medicalSupport
    }, 'Camp statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, delete: deleteCamp, getStats };
