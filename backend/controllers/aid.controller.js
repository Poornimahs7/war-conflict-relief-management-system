// Aid Distribution Controller
const { pool } = require('../config/db');
const ApiResponse = require('../utils/response');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { search, camp_id, aid_type } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (a.aid_type LIKE ? OR a.distributed_by LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (camp_id) {
      whereClause += ' AND a.camp_id = ?';
      params.push(camp_id);
    }
    if (aid_type) {
      whereClause += ' AND a.aid_type = ?';
      params.push(aid_type);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM Aid_Distributions a ${whereClause}`, params
    );
    const total = countResult[0].total;

    const [distributions] = await pool.execute(
      `SELECT a.*, c.name as camp_name, c.location as camp_location
       FROM Aid_Distributions a
       LEFT JOIN Relief_Camps c ON a.camp_id = c.id
       ${whereClause}
       ORDER BY a.distribution_date DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return ApiResponse.paginated(res, distributions, getPaginationMeta(total, page, limit), 'Aid distributions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [distributions] = await pool.execute(
      `SELECT a.*, c.name as camp_name, c.location as camp_location
       FROM Aid_Distributions a
       LEFT JOIN Relief_Camps c ON a.camp_id = c.id
       WHERE a.id = ?`, [id]
    );

    if (distributions.length === 0) {
      return ApiResponse.error(res, 'Aid distribution not found', 404);
    }

    return ApiResponse.success(res, distributions[0], 'Aid distribution retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { aid_type, quantity, distribution_date, distributed_by, camp_id } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO Aid_Distributions (aid_type, quantity, distribution_date, distributed_by, camp_id) VALUES (?, ?, ?, ?, ?)',
      [aid_type, quantity, distribution_date, distributed_by, camp_id]
    );

    const [distributions] = await pool.execute('SELECT * FROM Aid_Distributions WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, distributions[0], 'Aid distribution recorded successfully', 201);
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
    await pool.execute(`UPDATE Aid_Distributions SET ${fields.join(', ')} WHERE id = ?`, values);

    const [distributions] = await pool.execute('SELECT * FROM Aid_Distributions WHERE id = ?', [id]);
    return ApiResponse.success(res, distributions[0], 'Aid distribution updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteAid = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM Aid_Distributions WHERE id = ?', [id]);
    return ApiResponse.success(res, null, 'Aid distribution deleted successfully');
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [totalAid] = await pool.execute('SELECT COUNT(*) as count FROM Aid_Distributions');
    const [totalQuantity] = await pool.execute('SELECT SUM(quantity) as total FROM Aid_Distributions');
    const [byType] = await pool.execute('SELECT aid_type, COUNT(*) as count, SUM(quantity) as total_quantity FROM Aid_Distributions GROUP BY aid_type');
    const [byMonth] = await pool.execute(
      `SELECT DATE_FORMAT(distribution_date, '%Y-%m') as month, COUNT(*) as count, SUM(quantity) as total
       FROM Aid_Distributions
       WHERE distribution_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY month
       ORDER BY month`
    );

    return ApiResponse.success(res, {
      totalDistributions: totalAid[0].count,
      totalQuantity: totalQuantity[0].total || 0,
      byType,
      byMonth
    }, 'Aid statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, delete: deleteAid, getStats };
