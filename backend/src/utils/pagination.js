// Mengurai parameter limit dan offset dari query string
function parsePagination(query) {
  const limitMentah = query.limit;
  const offsetMentah = query.offset;

  let limit = 100;
  let offset = 0;

  if (limitMentah !== undefined) {
    const n = Number(limitMentah);
    if (!Number.isInteger(n) || n < 1 || n > 500) {
      return { error: 'limit harus berupa bilangan bulat 1 sampai 500' };
    }
    limit = n;
  }

  if (offsetMentah !== undefined) {
    const n = Number(offsetMentah);
    if (!Number.isInteger(n) || n < 0) {
      return { error: 'offset harus berupa bilangan bulat tidak negatif' };
    }
    offset = n;
  }

  return { limit, offset };
}

module.exports = { parsePagination };
