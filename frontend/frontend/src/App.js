
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Auth Pages
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

// Webcam / Proctoring View
import WebcamView from "./WebcamView";

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard";
import CreateTest from "./pages/Admin/CreateTest";
import AssignTest from "./pages/Admin/AssignTest";
import CreateGroup from "./pages/Admin/CreateGroup";
import ViewReports from "./pages/Admin/ViewReports";
import CreateMCQ from "./pages/Admin/CreateMCQ";
import CreateDescriptive from "./pages/Admin/CreateDescriptive";
import CreateCoding from "./pages/Admin/CreateCoding";

// Student Pages
import StudentDashboard from "./pages/Student/StudentDashboard";
import AttemptTest from "./pages/Student/AttemptTest";
import Result from "./pages/Student/Result";

// Components
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Webcam Route */}
        <Route path="/webcam" element={<WebcamView />} />

        {/* Admin routes (Protected) */}
        <Route
          path="/admin"
          element={
            <PrivateRoute role="admin">
              <AdminDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/create-test"
          element={
            <PrivateRoute role="admin">
              <CreateTest />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/create-test/mcq"
          element={
            <PrivateRoute role="admin">
              <CreateMCQ />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/create-test/descriptive"
          element={
            <PrivateRoute role="admin">
              <CreateDescriptive />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/create-test/coding"
          element={
            <PrivateRoute role="admin">
              <CreateCoding />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/assign-test"
          element={
            <PrivateRoute role="admin">
              <AssignTest />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/create-group"
          element={
            <PrivateRoute role="admin">
              <CreateGroup />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/view-reports"
          element={
            <PrivateRoute role="admin">
              <ViewReports />
            </PrivateRoute>
          }
        />

        {/* Student routes (Protected) */}
        <Route
          path="/student"
          element={
            <PrivateRoute role="student">
              <StudentDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/student/attempt-test/:id"
          element={
            <PrivateRoute role="student">
              <AttemptTest />
            </PrivateRoute>
          }
        />

        <Route
          path="/student/result"
          element={
            <PrivateRoute role="student">
              <Result />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
