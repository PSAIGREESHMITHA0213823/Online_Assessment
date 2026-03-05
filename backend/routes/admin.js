const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// Create a test
router.post("/create-test", verifyToken, async (req, res) => {
  const { title, type } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO tests (title, type) VALUES ($1, $2) RETURNING *",
      [title, type]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Assign test to students
router.post("/assign-test", verifyToken, async (req, res) => {
  const { testId, studentIds } = req.body;
  try {
    for (let studentId of studentIds) {
      await pool.query(
        "INSERT INTO student_tests (student_id, test_id) VALUES ($1, $2)",
        [studentId, testId]
      );
    }
    res.json({ message: "Test assigned successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
