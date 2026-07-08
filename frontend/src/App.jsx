import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/dashboard/Dashboard";
import Departments from "./pages/departments/Departments";
import Courses from "./pages/courses/Courses";
import Subjects from "./pages/subjects/Subjects";
import Faculty from "./pages/faculty/Faculty";
import Students from "./pages/students/Students";
import Attendance from "./pages/attendance/Attendance";
import Marks from "./pages/marks/Marks";
import Fees from "./pages/fees/Fees";
import Users from "./pages/users/Users";
import Profile from "./pages/profile/Profile";

import { ROLES } from "./utils/constants";

const App = () => {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected app routes, all sharing the dashboard shell */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/departments"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <Departments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courses"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <Courses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/subjects"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.FACULTY]}>
              <Subjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <Faculty />
            </ProtectedRoute>
          }
        />
        <Route
          path="/students"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.FACULTY]}>
              <Students />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT]}>
              <Attendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marks"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT]}>
              <Marks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fees"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT]}>
              <Fees />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <Users />
            </ProtectedRoute>
          }
        />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Fallback redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
