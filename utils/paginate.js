const paginate = async (model, query = {}, reqQuery = {}, options = {}) => {
  const { page = 1, limit = 6, sort = "-createdAt" } = reqQuery;

  const paginateOptions = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    ...options,
  };
  try {
    const result = await model.paginate(query, paginateOptions);
    return {
      data: result.docs,
      totalDocs: result.totalDocs,
      limit: result.limit,
      firstPage: result.firstPage,
      totalPages: result.totalPages,
      currentPage: result.page, // ✅ FIXED camelCase
      lastPage: result.lastPage,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
      nextPage: result.nextPage, // ✅ Add these for pagination buttons
      previousPage: result.prevPage,
    };
  } catch (err) {
    console.error("Pagination error:", err);
    throw err;
  }
};
module.exports = paginate;
