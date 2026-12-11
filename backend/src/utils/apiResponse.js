export function sendSuccess(res, message, data = null, statusCode = 200, meta = undefined) {
  const payload = {
    success: true,
    message,
    data,
  };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendPaginated(res, message, items, { page, limit, total }) {
  return sendSuccess(res, message, items, 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}

export function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 12));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
