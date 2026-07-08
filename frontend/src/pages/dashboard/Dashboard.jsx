import React from "react";
import { useAuth } from "../../hooks/useAuth";
import { ROLES } from "../../utils/constants";
import AdminDashboard from "./AdminDashboard";
import FacultyDashboard from "./FacultyDashboard";
import StudentDashboard from "./StudentDashboard";

// Single /dashboard route that renders the correct role-specific dashboard.
// Keeps routing simple in App.jsx and Sidebar (one nav item for everyone).
const Dashboard = () => {
  const { role } = useAuth();

  if (role === ROLES.ADMIN) return <AdminDashboard />;
  if (role === ROLES.FACULTY) return <FacultyDashboard />;
  if (role === ROLES.STUDENT) return <StudentDashboard />;

  return null;
};

export default Dashboard;
