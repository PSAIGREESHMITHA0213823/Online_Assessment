import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios.js"; // make sure this exists
import Navbar from "../../components/Navbar.jsx";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student"); // default role
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
  try {
  const res = await API.post("/auth/register", {
    name,
    email,
    password,
    role,
  });

  // 🔥 THE FIX: Check where the data is. 
  // If res.data.name is undefined, try res.data.user.name
  const registeredUser = res.data.user || res.data;
  
  alert(`User "${registeredUser.name || name}" registered successfully as ${registeredUser.role || role}!`);
  navigate("/"); 
}
 catch (err) {
  console.log("FULL ERROR:", err);
  console.log("ERROR RESPONSE:", err.response);
  console.log("ERROR DATA:", err.response?.data);

  alert(err.response?.data?.message || err.response?.data || "Registration failed");
}

    
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: "50px", maxWidth: "400px", margin: "auto" }}>
        <h2>Register</h2>
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
          />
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
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
          >
            <option value="admin">Admin</option>
            <option value="student">Student</option>
          </select>
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#062ef3",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
