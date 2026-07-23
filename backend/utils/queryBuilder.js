// Dynamic Query Builder for Filtering and Searching
const buildWhereClause = (filters, allowedFields) => {
  const conditions = [];
  const values = [];

  Object.keys(filters).forEach(key => {
    if (allowedFields.includes(key) && filters[key] !== undefined && filters[key] !== '') {
      if (key === 'search') {
        // Search across multiple fields handled separately
      } else if (typeof filters[key] === 'string' && filters[key].includes('%')) {
        conditions.push(`${key} LIKE ?`);
        values.push(filters[key]);
      } else {
        conditions.push(`${key} = ?`);
        values.push(filters[key]);
      }
    }
  });

  return {
    where: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values
  };
};

const buildSearchClause = (searchTerm, searchFields) => {
  if (!searchTerm || searchFields.length === 0) {
    return { where: '', values: [] };
  }

  const conditions = searchFields.map(field => `${field} LIKE ?`);
  const values = searchFields.map(() => `%${searchTerm}%`);

  return {
    where: `WHERE (${conditions.join(' OR ')})`,
    values
  };
};

module.exports = { buildWhereClause, buildSearchClause };
