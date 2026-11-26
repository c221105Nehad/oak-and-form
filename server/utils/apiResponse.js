export const sendSuccess = (res, { data = null, message, status = 200, pagination } = {}) =>
  res.status(status).json({
    success: true,
    ...(message && { message }),
    ...(data !== null && { data }),
    ...(pagination && { pagination }),
  });