export const success = (res, data, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, data, message });

export const paginated = (res, data, meta) =>
  res.json({ success: true, data, meta });

export const fail = (res, status, message, errors) =>
  res.status(status).json({ success: false, message, ...(errors && { errors }) });