const express = require("express");
const router = express.Router();
const axios = require("axios");
const FormData = require("form-data");
const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "OnlineAssessment",
  password: "postgres",
  port: 5432,
});

router.post("/detect", async (req, res) => {
  try {
    const { imageBase64, studentEmail } = req.body;

    const buffer = Buffer.from(
      imageBase64.replace(/^data:image\/\w+;base64,/, ""),
      "base64"
    );

    const form = new FormData();
    form.append("image", buffer, "frame.jpg");

    const response = await axios.post(
      "http://localhost:5001/detect",
      form,
      { headers: form.getHeaders() }
    );

    const data = response.data;

    // If violation exists → Save in DB
    if (data.warning) {
      await pool.query(
        "INSERT INTO violations (student_email, violation_type) VALUES ($1, $2)",
        [studentEmail, data.warning]
      );
    }

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Detection failed" });
  }
});

module.exports = router;