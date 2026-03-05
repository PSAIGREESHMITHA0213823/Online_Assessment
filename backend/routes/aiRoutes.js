
// // // const express = require("express");
// // // const router = express.Router();
// // // const axios = require("axios");
// // // const FormData = require("form-data");
// // // const { Pool } = require("pg");

// // // const pool = new Pool({
// // //   user: "postgres", 
// // //   host: "localhost", 
// // //   database: "OnlineAssessment",
// // //   password: "postgres", 
// // //   port: 5432,
// // // });

// // // // GET route for fetching violations history
// // // router.get("/violations", async (req, res) => {
// // //   try {
// // //     const result = await pool.query(
// // //       "SELECT * FROM violations ORDER BY detected_at DESC LIMIT 20"
// // //     );
// // //     res.json(result.rows);
// // //   } catch (err) {
// // //     res.status(500).json({ error: "Failed to fetch violations" });
// // //   }
// // // });

// // // router.post("/detect", async (req, res) => {
// // //     console.log("📸 AI ROUTE HIT");
// // //   try {
// // //     const { imageBase64, studentId } = req.body;
// // //     const io = req.app.get("socketio"); 

// // //     // 1. Prepare image buffer
// // //     const buffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
    
// // //     // 2. Create Form Data
// // //     const form = new FormData();
// // //     form.append("image", buffer, { filename: "frame.jpg", contentType: "image/jpeg" });

// // //     // 3. 🔥 THE CRITICAL FIX: Pointing to http://127.0.0.1:5001
// // //     // Note: If you leave it as 127.0.0.1, it defaults to port 80!
// // //     const response = await axios.post(
// // //   "http://127.0.0.1:5001/detect",
// // //   form,
// // //   {
// // //     headers: form.getHeaders()
// // //   }
// // // );
    
// // //     const data = response.data;

// // //     // 4. 🔥 IF AI SEES PHONE OR MULTIPLE PEOPLE:
// // //     if (data.warning && io) {
// // //       console.log(`🚨 SIGNAL SENT: ${data.warning} for Student: ${studentId}`);

// // //       // 1. Save violation to Database
// // //       await pool.query(
// // //         "INSERT INTO violations (student_email, violation_type) VALUES ($1, $2)",
// // //         [studentId, data.warning]
// // //       );

// // //       // 2. SEND RED ALERT TO ADMIN DASHBOARD
// // //       io.to("admin-room").emit("ai-violation-alert", {
// // //         studentId: studentId,
// // //         message: data.warning,
// // //         time: new Date().toLocaleTimeString()
// // //       });
// // //     }

// // //     res.json(data);
// // //   } catch (error) {
// // //     // This logs why it failed (Usually because Python isn't on 5001)
// // //     console.error("AI Route Error:", error.message);
// // //     res.status(500).json({ error: "AI Server connection failed on port 5001" });
// // //   }
// // // });

// // // module.exports = router;
// // const express = require("express");
// // const router = express.Router();
// // const axios = require("axios");
// // const FormData = require("form-data");

// // router.post("/detect", async (req, res) => {
// //   try {
// //     const { imageBase64, studentId } = req.body;
// //     const io = req.app.get("socketio"); 

// //     // Professional Base64 stripping
// //     const buffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
    
// //     const form = new FormData();
// //     form.append("image", buffer, { filename: "frame.jpg", contentType: "image/jpeg" });

// //     const response = await axios.post("http://127.0.0.1", form, {
// //       headers: form.getHeaders(),
// //       timeout: 3000
// //     });
    
// //     const data = response.data;

// //     if (data.warning && io) {
// //       console.log(`🚨 SIGNAL BROADCAST: ${data.warning} for ${studentId}`);
      
// //       const payload = {
// //         studentId: studentId,
// //         message: data.warning,
// //         time: new Date().toLocaleTimeString()
// //       };

// //       // GLOBAL EMIT: Ensures both Student and Admin receive the warning
// //       io.emit("ai-violation-alert", payload);
// //     }

// //     res.json(data);
// //   } catch (error) {
// //     console.error("AI Bridge Error:", error.message);
// //     res.status(500).json({ error: "AI Server Unreachable" });
// //   }
// // });

// // module.exports = router;
// const express = require("express");
// const router = express.Router();
// const axios = require("axios");
// const FormData = require("form-data");

// router.post("/detect", async (req, res) => {
//   try {
//     const { imageBase64, studentId } = req.body;
//     const io = req.app.get("socketio"); 

//     if (!imageBase64) {
//       return res.status(400).json({ error: "No image provided" });
//     }

//     // Professional Base64 stripping
//     const buffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
    
//     const form = new FormData();
//     form.append("image", buffer, { filename: "frame.jpg", contentType: "image/jpeg" });

//     // 🔥 FIXED: Pointing to Port 5001 AND adding the /detect path
//     const response = await axios.post("http://127.0.0.1:5001", form, {
//       headers: form.getHeaders(),
//       timeout: 5000 // Increased timeout for deep-learning processing
//     });
    
//     const data = response.data;

//     // 🔥 SIGNAL LOGIC: Broadcast the warning to the Dashboards
//     if (data.warning && io) {
//       console.log(`🚨 SIGNAL BROADCAST: ${data.warning} for ${studentId}`);
      
//       const payload = {
//         studentId: studentId,
//         message: data.warning,
//         time: new Date().toLocaleTimeString()
//       };

//       // Emit to Admin and Student Dashboards
//       io.emit("ai-violation-alert", payload);
      
//       // Also emit to the specific student room as a backup
//       io.to(studentId).emit("ai-violation-alert", payload);
//     }

//     res.json(data);
//   } catch (error) {
//     // This will now tell you exactly if the Python server is down
//     console.error("❌ AI Bridge Error:", error.message);
//     res.status(500).json({ 
//         error: "AI Server Unreachable", 
//         details: "Ensure Python is running on http://127.0.0.1:5001" 
//     });
//   }
// });

// module.exports = router;
const express = require("express");
const router = express.Router();
const axios = require("axios");
const FormData = require("form-data");

router.post("/detect", async (req, res) => {
  try {
    const { imageBase64, studentId } = req.body;
    const io = req.app.get("socketio");

    if (!imageBase64) return res.status(400).json({ error: "No image provided" });

    const buffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");

    const form = new FormData();
    form.append("image", buffer, { filename: "frame.jpg", contentType: "image/jpeg" });

    const response = await axios.post("http://127.0.0.1:5001/detect", form, {
      headers: form.getHeaders(),
      timeout: 5000
    });

    const data = response.data;

    if (data.warning && io) {
      const payload = {
        studentId,
        message: data.warning,
        time: new Date().toLocaleTimeString()
      };
      io.emit("ai-violation-alert", payload);
      io.to(studentId).emit("ai-violation-alert", payload);
    }

    res.json(data);
  } catch (error) {
    console.error("❌ AI Bridge Error:", error.message);
    res.status(500).json({
      error: "AI Server Unreachable",
      details: "Ensure Python is running on http://127.0.0.1:5001"
    });
  }
});

module.exports = router;