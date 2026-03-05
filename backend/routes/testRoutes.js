const express = require("express");
const router = express.Router();
const { createTest, getStudents, assignTest } = require("../controllers/testController");
const verifyToken = require("../middleware/authMiddleware");

// Create test
router.post("/create", verifyToken, createTest);

// Get all students
router.get("/students", verifyToken, getStudents);

// Assign test
router.post("/assign", verifyToken, assignTest);

module.exports = router;
