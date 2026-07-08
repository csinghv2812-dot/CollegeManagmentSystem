const normalizeRole = (role) => (typeof role === "string" ? role.trim().toLowerCase() : role);

exports.authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      // Check if user exists in req
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not authenticated",
        });
      }

      // Check if user has allowed role
      const currentRole = normalizeRole(req.user.role);
      const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

      if (normalizedAllowedRoles.length > 0 && !normalizedAllowedRoles.includes(currentRole)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource",
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Authorization check failed",
        error: error.message,
      });
    }
  };
};

exports.authorizeAdmin = (req, res, next) => {
  try {
    if (!req.user || normalizeRole(req.user.role) !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Authorization check failed",
      error: error.message,
    });
  }
};

exports.authorizeFaculty = (req, res, next) => {
  try {
    if (!req.user || !["admin", "faculty"].includes(normalizeRole(req.user.role))) {
      return res.status(403).json({
        success: false,
        message: "Faculty or Admin access required",
      });
    }
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Authorization check failed",
      error: error.message,
    });
  }
};

exports.authorizeStudent = (req, res, next) => {
  try {
    if (!req.user || normalizeRole(req.user.role) !== "student") {
      return res.status(403).json({
        success: false,
        message: "Student access required",
      });
    }
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Authorization check failed",
      error: error.message,
    });
  }
};
