const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// Get assigned tests for logged-in student
router.get("/tests", verifyToken, async (req, res) => {
  try {
    const studentId = req.user.id;

    const result = await pool.query(
      `SELECT t.id, t.title, t.type
       FROM tests t
       JOIN student_tests st ON t.id = st.test_id
       WHERE st.student_id = $1`,
      [studentId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database fetch failed" });
  }
});

module.exports = router;
