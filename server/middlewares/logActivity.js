const { SystemLog } = require('../models');

const SENSITIVE_FIELDS = ['password', 'current_password', 'new_password', 'confirm_password', 'otp', 'token'];

const sanitizeBody = (body) => {
  if (!body || typeof body !== 'object') return body;
  const sanitized = { ...body };
  SENSITIVE_FIELDS.forEach(field => {
    if (sanitized[field]) sanitized[field] = '***';
  });
  return sanitized;
};

const logActivity = (action) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = function (data) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        SystemLog.create({
          user_id: req.user?.id || null,
          action,
          details: JSON.stringify({
            method: req.method,
            url: req.originalUrl,
            body: req.method !== 'GET' ? sanitizeBody(req.body) : undefined,
          }),
          ip_address: req.ip || req.connection?.remoteAddress,
          user_agent: req.headers['user-agent'],
        }).catch(() => {});
      }
      return originalJson(data);
    };
    next();
  };
};

module.exports = logActivity;
