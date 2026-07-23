// NGO Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, focus_area } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (ngo_name LIKE ? OR contact_email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (focus_area) {
      whereClause += ' AND focus_area LIKE ?';
      params.push(`%${focus_area}%`);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM NGOs ${whereClause}`, params
    );
    const total = countResult[0].total;

    const [ngos] = await pool.execute(
      `SELECT * FROM NGOs ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(res, ngos, getPaginationMeta(total, page, limit), 'NGOs retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [ngos] = await pool.execute('SELECT * FROM NGOs WHERE id = ?', [id]);

    if (ngos.length === 0) {
      return ApiResponse.error(res, 'NGO not found', 404);
    }

    return ApiResponse.success(res, ngos[0], 'NGO retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { ngo_name, contact_email, phone, focus_area } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO NGOs (ngo_name, contact_email, phone, focus_area) VALUES (?, ?, ?, ?)',
      [ngo_name, contact_email, phone, focus_area]
    );

    const [ngos] = await pool.execute('SELECT * FROM NGOs WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, ngos[0], 'NGO registered successfully', 201);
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
    await pool.execute(`UPDATE NGOs SET ${fields.join(', ')} WHERE id = ?`, values);

    const [ngos] = await pool.execute('SELECT * FROM NGOs WHERE id = ?', [id]);
    return ApiResponse.success(res, ngos[0], 'NGO updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteNGO = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM NGOs WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'NGO deleted successfully');
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [totalNGOs] = await pool.execute('SELECT COUNT(*) as count FROM NGOs');
    const [focusAreas] = await pool.execute('SELECT focus_area, COUNT(*) as count FROM NGOs GROUP BY focus_area');

    return ApiResponse.success(res, {
      totalNGOs: totalNGOs[0].count,
      byFocusArea: focusAreas
    }, 'NGO statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, delete: deleteNGO, getStats };
