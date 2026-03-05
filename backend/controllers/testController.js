const pool = require("../config/db");

// Create Test
exports.createTest = async (req, res) => {
  try {
    const { title, type } = req.body;
    const userId = req.user.id;

    const result = await pool.query(
      "INSERT INTO tests (title, type, created_by) VALUES ($1,$2,$3) RETURNING *",
      [title, type, userId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all students (for assigning)
exports.getStudents = async (req, res) => {
  try {
    const students = await pool.query(
      "SELECT id, name, email FROM users WHERE role='student'"
    );
    res.json(students.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Assign test to student
exports.assignTest = async (req, res) => {
  try {
    const { testId, studentIds } = req.body; // studentIds = array

    for (const studentId of studentIds) {
      await pool.query(
        "INSERT INTO assigned_tests (test_id, student_id) VALUES ($1, $2)",
        [testId, studentId]
      );
    }

    res.json({ message: "Test assigned successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
