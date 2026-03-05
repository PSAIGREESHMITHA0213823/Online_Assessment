import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    
    const adminEmail = "admin@example.com";
    const studentEmail = "student1@example.com";
    const student2Email = "student2@example.com";
    const student3Email = "student3@example.com";
    const student4Email = "student4@example.com";
    const student5Email = "student5@example.com";
    const student6Email = "student6@example.com";
    const student7Email = "student7@example.com";
    const student8Email = "student8@example.com";
    const student9Email = "student9@example.com";
    const student10Email = "student10@example.com";
    const student11Email = "student11@example.com";

    if (email === adminEmail) {
      localStorage.setItem("token", "dummy-token-admin");
      localStorage.setItem("role", "admin");
      navigate("/admin");
    } else if (email === studentEmail || email === student2Email || email === student3Email || email === student4Email || email === student5Email || email === student6Email || email === student7Email || email === student8Email || email === student9Email || email === student10Email || email === student11Email) {
      localStorage.setItem("token", "dummy-token-student");
      localStorage.setItem("role", "student");
      navigate("/student");
    } else {
      alert("Email not recognized. Please try again.");
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: "50px", maxWidth: "400px", margin: "auto" }}>
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
          />
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "20px",
              backgroundColor: "#410ae8",
              color: "white",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            Login
          </button>
        </form>
        
      </div>
    </div>
  );
};

export default Login;
