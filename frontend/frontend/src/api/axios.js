import axios from "axios";

const API = axios.create({
  // 🔥 FIXED: Added /api to match professional backend routing
  baseURL: "http://localhost:5000/api", 
});

export default API;
