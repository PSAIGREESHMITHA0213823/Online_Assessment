import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children, role }) => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role")?.toLowerCase(); // normalize

  if (!token) return <Navigate to="/" />;
  if (role && userRole !== role.toLowerCase()) return <Navigate to="/" />;

  return children;
};

export default PrivateRoute;
