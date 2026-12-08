/**
 * Middleware factory to restrict route access to specific user roles.
 * Example: authorize('agent', 'admin')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: insufficient permissions',
      });
    }

    return next();
  };
};

module.exports = authorize;
