// Volunteer Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, availability_status, assigned_camp } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (v.full_name LIKE ? OR v.skills LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (availability_status) {
      whereClause += ' AND v.availability_status = ?';
      params.push(availability_status);
    }
    if (assigned_camp) {
      whereClause += ' AND v.assigned_camp = ?';
      params.push(assigned_camp);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM Volunteers v ${whereClause}`, params
    );
    const total = countResult[0].total;

    const [volunteers] = await pool.execute(
      `SELECT v.*, c.name as camp_name, c.location as camp_location
       FROM Volunteers v
       LEFT JOIN Relief_Camps c ON v.assigned_camp = c.id
       ${whereClause}
       ORDER BY v.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(res, volunteers, getPaginationMeta(total, page, limit), 'Volunteers retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [volunteers] = await pool.execute(
      `SELECT v.*, c.name as camp_name, c.location as camp_location
       FROM Volunteers v
       LEFT JOIN Relief_Camps c ON v.assigned_camp = c.id
       WHERE v.id = ?`, [id]
    );

    if (volunteers.length === 0) {
      return ApiResponse.error(res, 'Volunteer not found', 404);
    }

    return ApiResponse.success(res, volunteers[0], 'Volunteer retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { full_name, skills, availability_status, assigned_camp } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO Volunteers (full_name, skills, availability_status, assigned_camp) VALUES (?, ?, ?, ?)',
      [full_name, skills, availability_status, assigned_camp || null]
    );

    const [volunteers] = await pool.execute('SELECT * FROM Volunteers WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, volunteers[0], 'Volunteer registered successfully', 201);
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
    await pool.execute(`UPDATE Volunteers SET ${fields.join(', ')} WHERE id = ?`, values);

    const [volunteers] = await pool.execute('SELECT * FROM Volunteers WHERE id = ?', [id]);
    return ApiResponse.success(res, volunteers[0], 'Volunteer updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteVolunteer = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Volunteers WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'Volunteer deleted successfully');
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [totalVolunteers] = await pool.execute('SELECT COUNT(*) as count FROM Volunteers');
    const [availabilityStats] = await pool.execute('SELECT availability_status, COUNT(*) as count FROM Volunteers GROUP BY availability_status');
    const [assignedStats] = await pool.execute(
      `SELECT 
        CASE WHEN assigned_camp IS NOT NULL THEN 'Assigned' ELSE 'Unassigned' END as status,
        COUNT(*) as count
       FROM Volunteers
       GROUP BY status`
    );

    return ApiResponse.success(res, {
      totalVolunteers: totalVolunteers[0].count,
      byAvailability: availabilityStats,
      byAssignment: assignedStats
    }, 'Volunteer statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, delete: deleteVolunteer, getStats };
