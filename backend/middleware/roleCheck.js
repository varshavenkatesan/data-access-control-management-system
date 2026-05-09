/**
 * Role-based access control middleware factory
 * Creates a middleware that checks if the user has the required role
 * @param {string} requiredRole - The role required to access this endpoint
 * @returns {function} Middleware function
 */
export const requireRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (req.user.role !== requiredRole) {
      return res.status(403).json({ error: `This action requires ${requiredRole} role` });
    }

    next();
  };
};
