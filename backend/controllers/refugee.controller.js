// Refugee Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, camp_id, gender, health_status } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND r.full_name LIKE ?';
      params.push(`%${search}%`);
    }
    if (camp_id) {
      whereClause += ' AND r.camp_id = ?';
      params.push(camp_id);
    }
    if (gender) {
      whereClause += ' AND r.gender = ?';
      params.push(gender);
    }
    if (health_status) {
      whereClause += ' AND r.health_status = ?';
      params.push(health_status);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM Refugees r ${whereClause}`, params
    );
    const total = countResult[0].total;

    const [refugees] = await pool.execute(
      `SELECT r.*, c.name as camp_name, c.location as camp_location
       FROM Refugees r
       LEFT JOIN Relief_Camps c ON r.camp_id = c.id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(res, refugees, getPaginationMeta(total, page, limit), 'Refugees retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [refugees] = await pool.execute(
      `SELECT r.*, c.name as camp_name, c.location as camp_location
       FROM Refugees r
       LEFT JOIN Relief_Camps c ON r.camp_id = c.id
       WHERE r.id = ?`, [id]
    );

    if (refugees.length === 0) {
      return ApiResponse.error(res, 'Refugee not found', 404);
    }

    return ApiResponse.success(res, refugees[0], 'Refugee retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { full_name, age, gender, origin_region, health_status, camp_id } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO Refugees (full_name, age, gender, origin_region, health_status, camp_id) VALUES (?, ?, ?, ?, ?, ?)',
      [full_name, age, gender, origin_region, health_status, camp_id]
    );

    const [refugees] = await pool.execute('SELECT * FROM Refugees WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, refugees[0], 'Refugee registered successfully', 201);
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
    await pool.execute(`UPDATE Refugees SET ${fields.join(', ')} WHERE id = ?`, values);

    const [refugees] = await pool.execute('SELECT * FROM Refugees WHERE id = ?', [id]);
    return ApiResponse.success(res, refugees[0], 'Refugee updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteRefugee = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Refugees WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'Refugee deleted successfully');
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [totalRefugees] = await pool.execute('SELECT COUNT(*) as count FROM Refugees');
    const [genderStats] = await pool.execute('SELECT gender, COUNT(*) as count FROM Refugees GROUP BY gender');
    const [healthStats] = await pool.execute('SELECT health_status, COUNT(*) as count FROM Refugees GROUP BY health_status');
    const [ageGroups] = await pool.execute(
      `SELECT 
        CASE 
          WHEN age < 18 THEN 'Children (0-17)'
          WHEN age BETWEEN 18 AND 59 THEN 'Adults (18-59)'
          ELSE 'Elderly (60+)'
        END as age_group,
        COUNT(*) as count
       FROM Refugees
       GROUP BY age_group`
    );

    return ApiResponse.success(res, {
      totalRefugees: totalRefugees[0].count,
      byGender: genderStats,
      byHealth: healthStats,
      byAgeGroup: ageGroups
    }, 'Refugee statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, delete: deleteRefugee, getStats };
