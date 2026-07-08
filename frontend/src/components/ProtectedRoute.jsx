import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { PageLoader } from "./common/Skeleton";

/**
 * Wraps a route element and enforces:
 *  - the user must be authenticated (valid token + user in context)
 *  - if `allowedRoles` is provided, the user's role must be included
 *
 * Unauthenticated users are redirected to /login (remembering where they came from).
 * Authenticated users hitting a route outside their role are redirected to /dashboard.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, loading, role } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
