// // // // // // // // // // // const express = require("express");
// // // // // // // // // // // const http = require("http");
// // // // // // // // // // // const cors = require("cors");
// // // // // // // // // // // const { Server } = require("socket.io");

// // // // // // // // // // // const app = express();

// // // // // // // // // // // app.use(cors({
// // // // // // // // // // //   origin: "http://localhost:3000",
// // // // // // // // // // //   methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
// // // // // // // // // // //   credentials: true
// // // // // // // // // // // }));

// // // // // // // // // // // app.use(express.json());

// // // // // // // // // // // // --- AUTH ROUTES ---
// // // // // // // // // // // const authRoutes = require("./routes/authRoutes"); 

// // // // // // // // // // // app.use("/api/auth", authRoutes);

// // // // // // // // // // // const server = http.createServer(app);
// // // // // // // // // // // const io = new Server(server, { 
// // // // // // // // // // //   cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] } 
// // // // // // // // // // // });

// // // // // // // // // // // const students = {}; 

// // // // // // // // // // // io.on("connection", (socket) => {
// // // // // // // // // // //   // 1. Student Identity Registration
// // // // // // // // // // //   socket.on("student-join", ({ studentId }) => {
// // // // // // // // // // //     students[studentId] = socket.id;
// // // // // // // // // // //     socket.join(studentId); // Private room for student
// // // // // // // // // // //     console.log(`System: Student ${studentId} is now online.`);
// // // // // // // // // // //   });

// // // // // // // // // // //   // 2. Admin Registration
// // // // // // // // // // //   socket.on("admin-join", () => {
// // // // // // // // // // //     socket.join("admin-room"); // 🔥 CRITICAL: Admin must join this room
// // // // // // // // // // //     console.log("System: Administrator is monitoring live feeds.");
// // // // // // // // // // //   });

// // // // // // // // // // //   // 3. 🔥 VETERAN FIX: Properly Route Video Offer to Admin
// // // // // // // // // // //   socket.on("student-offer", (data) => {
// // // // // // // // // // //     // Send only to the admin-room so the Admin receives the webcam
// // // // // // // // // // //     socket.to("admin-room").emit("student-offer", data);
// // // // // // // // // // //   });

// // // // // // // // // // //   // 4. 🔥 VETERAN FIX: Route Admin Answer back to the specific Student
// // // // // // // // // // //   socket.on("admin-answer", ({ studentId, answer }) => {
// // // // // // // // // // //     io.to(studentId).emit("admin-answer", { answer });
// // // // // // // // // // //   });

// // // // // // // // // // //  // Add these to your server.js io.on("connection") block
// // // // // // // // // // // socket.on("student-ice", (data) => {
// // // // // // // // // // //   socket.to("admin-room").emit("student-ice", data);
// // // // // // // // // // // });

// // // // // // // // // // // socket.on("admin-ice", ({ studentId, candidate }) => {
// // // // // // // // // // //   io.to(studentId).emit("admin-ice", { candidate });
// // // // // // // // // // // });


// // // // // // // // // // //   // 6. Handle Disconnects & UI Clean-up
// // // // // // // // // // //   socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // //     delete students[studentId];
// // // // // // // // // // //     socket.to("admin-room").emit("student-left", { studentId });
// // // // // // // // // // //   });

// // // // // // // // // // //   socket.on("disconnect", () => {
// // // // // // // // // // //     const studentId = Object.keys(students).find(key => students[key] === socket.id);
// // // // // // // // // // //     if (studentId) {
// // // // // // // // // // //       delete students[studentId];
// // // // // // // // // // //       socket.to("admin-room").emit("student-left", { studentId });
// // // // // // // // // // //     }
// // // // // // // // // // //   });
// // // // // // // // // // // });

// // // // // // // // // // // server.listen(5000, () => console.log("CORE SYSTEM: Running on port 5000"));
// // // // // // // // // // const students = new Map();  // 🔥 Better than plain object

// // // // // // // // // // io.on("connection", (socket) => {
// // // // // // // // // //   console.log("New socket connected:", socket.id);

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 1️⃣ Student Join
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("student-join", ({ studentId }) => {
// // // // // // // // // //     students.set(socket.id, studentId);

// // // // // // // // // //     socket.join(studentId); // private room
// // // // // // // // // //     socket.join("students-room"); // optional tracking room

// // // // // // // // // //     console.log(`Student ${studentId} joined with socket ${socket.id}`);
// // // // // // // // // //   });

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 2️⃣ Admin Join
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("admin-join", () => {
// // // // // // // // // //     socket.join("admin-room");
// // // // // // // // // //     console.log("Admin joined monitoring room.");
// // // // // // // // // //   });

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 3️⃣ Student Sends Offer → Admin
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("student-offer", ({ studentId, offer }) => {
// // // // // // // // // //     io.to("admin-room").emit("student-offer", {
// // // // // // // // // //       studentId,
// // // // // // // // // //       offer
// // // // // // // // // //     });
// // // // // // // // // //   });

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 4️⃣ Admin Sends Answer → Specific Student
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("admin-answer", ({ studentId, answer }) => {
// // // // // // // // // //     io.to(studentId).emit("admin-answer", { answer });
// // // // // // // // // //   });

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 5️⃣ ICE Handling
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("student-ice", ({ studentId, candidate }) => {
// // // // // // // // // //     io.to("admin-room").emit("student-ice", {
// // // // // // // // // //       studentId,
// // // // // // // // // //       candidate
// // // // // // // // // //     });
// // // // // // // // // //   });

// // // // // // // // // //   socket.on("admin-ice", ({ studentId, candidate }) => {
// // // // // // // // // //     io.to(studentId).emit("admin-ice", { candidate });
// // // // // // // // // //   });

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 6️⃣ Student Left
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("student-left", ({ studentId }) => {
// // // // // // // // // //     socket.leave(studentId);

// // // // // // // // // //     io.to("admin-room").emit("student-left", {
// // // // // // // // // //       studentId
// // // // // // // // // //     });

// // // // // // // // // //     console.log(`Student ${studentId} left manually.`);
// // // // // // // // // //   });

// // // // // // // // // //   // ===============================
// // // // // // // // // //   // 7️⃣ Disconnect Handling (CRITICAL)
// // // // // // // // // //   // ===============================
// // // // // // // // // //   socket.on("disconnect", () => {
// // // // // // // // // //     const studentId = students.get(socket.id);

// // // // // // // // // //     if (studentId) {
// // // // // // // // // //       io.to("admin-room").emit("student-left", {
// // // // // // // // // //         studentId
// // // // // // // // // //       });

// // // // // // // // // //       students.delete(socket.id);

// // // // // // // // // //       console.log(`Student ${studentId} disconnected.`);
// // // // // // // // // //     }

// // // // // // // // // //     console.log("Socket disconnected:", socket.id);
// // // // // // // // // //   });
// // // // // // // // // // });  // ===============================
// // // // // // // // // //   // 🔔 AI VIOLATION ALERT (NEW)
// // // // // // // // // //   // ===============================
// // // // // // // // // //   // This is triggered by your aiRoutes.js when the Python AI sees a phone
// // // // // // // // // //   socket.on("ai-violation-alert", (data) => {
// // // // // // // // // //     console.log(`⚠️ VIOLATION: ${data.message} from Student ${data.studentId}`);
    
// // // // // // // // // //     // Broadcast the alert immediately to the Admin Room
// // // // // // // // // //     io.to("admin-room").emit("ai-violation-alert", {
// // // // // // // // // //       studentId: data.studentId,
// // // // // // // // // //       message: data.message,
// // // // // // // // // //       time: new Date().toLocaleTimeString()
// // // // // // // // // //     });
// // // // // // // // // //   });
// // // // // // // // // const express = require("express");
// // // // // // // // // const http = require("http");
// // // // // // // // // const { Server } = require("socket.io");
// // // // // // // // // const cors = require("cors");
// // // // // // // // // const path = require("path");

// // // // // // // // // const app = express();
// // // // // // // // // const server = http.createServer(app);

// // // // // // // // // // 1️⃣ INITIALIZE SOCKET.IO
// // // // // // // // // const io = new Server(server, {
// // // // // // // // //   cors: {
// // // // // // // // //     origin: "*", // Allow all origins for development
// // // // // // // // //     methods: ["GET", "POST"]
// // // // // // // // //   }
// // // // // // // // // });

// // // // // // // // // // 2️⃣ MIDDLEWARE
// // // // // // // // // app.use(cors());
// // // // // // // // // app.use(express.json({ limit: "50mb" })); // Increased limit for base64 images

// // // // // // // // // // 🔥 CRITICAL: Share io with your routes
// // // // // // // // // app.set("socketio", io);

// // // // // // // // // // 3️⃣ IMPORT ROUTES
// // // // // // // // // const aiRoutes = require("./routes/aiRoutes");
// // // // // // // // // app.use("/api/ai", aiRoutes);

// // // // // // // // // // 4️⃣ SOCKET.IO LOGIC
// // // // // // // // // const students = new Map();

// // // // // // // // // io.on("connection", (socket) => {
// // // // // // // // //   console.log("New socket connected:", socket.id);

// // // // // // // // //   // Student Join
// // // // // // // // //   socket.on("student-join", ({ studentId }) => {
// // // // // // // // //     students.set(socket.id, studentId);
// // // // // // // // //     socket.join(studentId);
// // // // // // // // //     socket.join("students-room");
// // // // // // // // //     console.log(`Student ${studentId} joined room.`);
// // // // // // // // //   });

// // // // // // // // //   // Admin Join
// // // // // // // // //   socket.on("admin-join", () => {
// // // // // // // // //     socket.join("admin-room");
// // // // // // // // //     console.log("Admin joined monitoring room.");
// // // // // // // // //   });

// // // // // // // // //   // AI Violation Alert (Shouts to Admin Dashboard)
// // // // // // // // //   socket.on("ai-violation-alert", (data) => {
// // // // // // // // //     console.log(`⚠️ VIOLATION: ${data.message} from Student ${data.studentId}`);
// // // // // // // // //     io.to("admin-room").emit("ai-violation-alert", {
// // // // // // // // //       studentId: data.studentId,
// // // // // // // // //       message: data.message,
// // // // // // // // //       time: new Date().toLocaleTimeString()
// // // // // // // // //     });
// // // // // // // // //   });

// // // // // // // // //   // WebRTC: Student Sends Offer → Admin
// // // // // // // // //   socket.on("student-offer", ({ studentId, offer }) => {
// // // // // // // // //     io.to("admin-room").emit("student-offer", { studentId, offer });
// // // // // // // // //   });

// // // // // // // // //   // WebRTC: Admin Sends Answer → Student
// // // // // // // // //   socket.on("admin-answer", ({ studentId, answer }) => {
// // // // // // // // //     io.to(studentId).emit("admin-answer", { answer });
// // // // // // // // //   });

// // // // // // // // //   // WebRTC: ICE Handling
// // // // // // // // //   socket.on("student-ice", ({ studentId, candidate }) => {
// // // // // // // // //     io.to("admin-room").emit("student-ice", { studentId, candidate });
// // // // // // // // //   });

// // // // // // // // //   socket.on("admin-ice", ({ studentId, candidate }) => {
// // // // // // // // //     io.to(studentId).emit("admin-ice", { candidate });
// // // // // // // // //   });

// // // // // // // // //   // Student Left
// // // // // // // // //   socket.on("student-left", ({ studentId }) => {
// // // // // // // // //     socket.leave(studentId);
// // // // // // // // //     io.to("admin-room").emit("student-left", { studentId });
// // // // // // // // //     console.log(`Student ${studentId} left.`);
// // // // // // // // //   });

// // // // // // // // //   // Disconnect Handling
// // // // // // // // //   socket.on("disconnect", () => {
// // // // // // // // //     const studentId = students.get(socket.id);
// // // // // // // // //     if (studentId) {
// // // // // // // // //       io.to("admin-room").emit("student-left", { studentId });
// // // // // // // // //       students.delete(socket.id);
// // // // // // // // //     }
// // // // // // // // //     console.log("Socket disconnected:", socket.id);
// // // // // // // // //   });
// // // // // // // // // });

// // // // // // // // // // 5️⃣ START SERVER
// // // // // // // // // const PORT = 5000;
// // // // // // // // // server.listen(PORT, () => {
// // // // // // // // //   console.log(`🚀 Node Server running on http://localhost:${PORT}`);
// // // // // // // // // });
// // // // // // // // // //correct 
// // // // // // // // const express = require("express");
// // // // // // // // const http = require("http");
// // // // // // // // const { Server } = require("socket.io");
// // // // // // // // const cors = require("cors");
// // // // // // // // const path = require("path");

// // // // // // // // const app = express();
// // // // // // // // const server = http.createServer(app);

// // // // // // // // const io = new Server(server, {
// // // // // // // //   cors: {
// // // // // // // //     origin: "*",
// // // // // // // //     methods: ["GET", "POST"]
// // // // // // // //   }
// // // // // // // // });

// // // // // // // // app.use(cors());
// // // // // // // // app.use(express.json({ limit: "50mb" }));

// // // // // // // // app.set("socketio", io);

// // // // // // // // const aiRoutes = require("./routes/aiRoutes");
// // // // // // // // app.use("/api/ai", aiRoutes);

// // // // // // // // const students = new Map();

// // // // // // // // io.on("connection", (socket) => {
// // // // // // // //   console.log("New socket connected:", socket.id);

// // // // // // // //   socket.on("student-join", ({ studentId }) => {
// // // // // // // //     students.set(socket.id, studentId);
// // // // // // // //     socket.join(studentId);
// // // // // // // //     socket.join("students-room");
// // // // // // // //     console.log(`Student ${studentId} joined room.`);
// // // // // // // //   });

// // // // // // // //   socket.on("admin-join", () => {
// // // // // // // //     socket.join("admin-room");
// // // // // // // //     console.log("Admin joined monitoring room.");
// // // // // // // //   });

// // // // // // // //   socket.on("ai-violation-alert", (data) => {
// // // // // // // //     console.log(`⚠️ VIOLATION: ${data.message} from Student ${data.studentId}`);
// // // // // // // //     io.to("admin-room").emit("ai-violation-alert", {
// // // // // // // //       studentId: data.studentId,
// // // // // // // //       message: data.message,
// // // // // // // //       time: new Date().toLocaleTimeString()
// // // // // // // //     });
// // // // // // // //   });

// // // // // // // //   socket.on("student-offer", ({ studentId, offer }) => {
// // // // // // // //     io.to("admin-room").emit("student-offer", { studentId, offer });
// // // // // // // //   });

// // // // // // // //   socket.on("admin-answer", ({ studentId, answer }) => {
// // // // // // // //     io.to(studentId).emit("admin-answer", { answer });
// // // // // // // //   });

// // // // // // // //   socket.on("student-ice", ({ studentId, candidate }) => {
// // // // // // // //     io.to("admin-room").emit("student-ice", { studentId, candidate });
// // // // // // // //   });

// // // // // // // //   socket.on("admin-ice", ({ studentId, candidate }) => {
// // // // // // // //     io.to(studentId).emit("admin-ice", { candidate });
// // // // // // // //   });

// // // // // // // //   socket.on("student-left", ({ studentId }) => {
// // // // // // // //     socket.leave(studentId);
// // // // // // // //     io.to("admin-room").emit("student-left", { studentId });
// // // // // // // //     console.log(`Student ${studentId} left.`);
// // // // // // // //   });

// // // // // // // //   // ===========================
// // // // // // // //   // ✅ ADDED: ADMIN MUTE/UNMUTE
// // // // // // // //   // ===========================

// // // // // // // //   socket.on("admin-mute-student", ({ studentId }) => {
// // // // // // // //     io.to(studentId).emit("mute-audio");
// // // // // // // //     console.log(`🔇 Admin muted ${studentId}`);
// // // // // // // //   });

// // // // // // // //   socket.on("admin-unmute-student", ({ studentId }) => {
// // // // // // // //     io.to(studentId).emit("unmute-audio");
// // // // // // // //     console.log(`🔊 Admin unmuted ${studentId}`);
// // // // // // // //   });

// // // // // // // //   socket.on("disconnect", () => {
// // // // // // // //     const studentId = students.get(socket.id);
// // // // // // // //     if (studentId) {
// // // // // // // //       io.to("admin-room").emit("student-left", { studentId });
// // // // // // // //       students.delete(socket.id);
// // // // // // // //     }
// // // // // // // //     console.log("Socket disconnected:", socket.id);
// // // // // // // //   });
// // // // // // // // });

// // // // // // // // const PORT = 5000;
// // // // // // // // server.listen(PORT, () => {
// // // // // // // //   console.log(`🚀 Node Server running on http://localhost:${PORT}`);
// // // // // // // // });
// // // // // // // //correct yesterday code
// // // // // // // const express = require("express");
// // // // // // // const http = require("http");
// // // // // // // const { Server } = require("socket.io");
// // // // // // // const cors = require("cors");
// // // // // // // const path = require("path");

// // // // // // // const app = express();
// // // // // // // const server = http.createServer(app);

// // // // // // // const io = new Server(server, {
// // // // // // //   cors: {
// // // // // // //     origin: "*",
// // // // // // //     methods: ["GET", "POST"]
// // // // // // //   }
// // // // // // // });

// // // // // // // app.use(cors());
// // // // // // // app.use(express.json({ limit: "50mb" }));

// // // // // // // app.set("socketio", io);

// // // // // // // const aiRoutes = require("./routes/aiRoutes");
// // // // // // // app.use("/api/ai", aiRoutes);

// // // // // // // const students = new Map();

// // // // // // // io.on("connection", (socket) => {
// // // // // // //   console.log("New socket connected:", socket.id);

// // // // // // //   socket.on("student-join", ({ studentId }) => {
// // // // // // //     students.set(socket.id, studentId);
// // // // // // //     socket.join(studentId);
// // // // // // //     socket.join("students-room");
// // // // // // //     console.log(`Student ${studentId} joined room.`);
// // // // // // //   });

// // // // // // //   socket.on("admin-join", () => {
// // // // // // //     socket.join("admin-room");
// // // // // // //     console.log("Admin joined monitoring room.");
// // // // // // //   });

// // // // // // //   socket.on("ai-violation-alert", (data) => {
// // // // // // //     console.log(`⚠️ VIOLATION: ${data.message} from Student ${data.studentId}`);
// // // // // // //     io.to("admin-room").emit("ai-violation-alert", {
// // // // // // //       studentId: data.studentId,
// // // // // // //       message: data.message,
// // // // // // //       time: new Date().toLocaleTimeString()
// // // // // // //     });
// // // // // // //   });

// // // // // // //   // ===========================
// // // // // // //   // ✅ ADDED: VOICE VIOLATION SUPPORT
// // // // // // //   // ===========================

// // // // // // //   socket.on("voice-violation", (data) => {
// // // // // // //     console.log(`🎤 VOICE DETECTED from Student ${data.studentId}`);

// // // // // // //     io.to("admin-room").emit("ai-violation-alert", {
// // // // // // //       studentId: data.studentId,
// // // // // // //       message: "Voice detected",
// // // // // // //       time: new Date().toLocaleTimeString()
// // // // // // //     });
// // // // // // //   });

// // // // // // //   socket.on("student-offer", ({ studentId, offer }) => {
// // // // // // //     io.to("admin-room").emit("student-offer", { studentId, offer });
// // // // // // //   });

// // // // // // //   socket.on("admin-answer", ({ studentId, answer }) => {
// // // // // // //     io.to(studentId).emit("admin-answer", { answer });
// // // // // // //   });

// // // // // // //   socket.on("student-ice", ({ studentId, candidate }) => {
// // // // // // //     io.to("admin-room").emit("student-ice", { studentId, candidate });
// // // // // // //   });

// // // // // // //   socket.on("admin-ice", ({ studentId, candidate }) => {
// // // // // // //     io.to(studentId).emit("admin-ice", { candidate });
// // // // // // //   });

// // // // // // //   socket.on("student-left", ({ studentId }) => {
// // // // // // //     socket.leave(studentId);
// // // // // // //     io.to("admin-room").emit("student-left", { studentId });
// // // // // // //     console.log(`Student ${studentId} left.`);
// // // // // // //   });

// // // // // // //   // ===========================
// // // // // // //   // ✅ ADMIN MUTE/UNMUTE
// // // // // // //   // ===========================

// // // // // // //   socket.on("admin-mute-student", ({ studentId }) => {
// // // // // // //     io.to(studentId).emit("mute-audio");
// // // // // // //     console.log(`🔇 Admin muted ${studentId}`);
// // // // // // //   });

// // // // // // //   socket.on("admin-unmute-student", ({ studentId }) => {
// // // // // // //     io.to(studentId).emit("unmute-audio");
// // // // // // //     console.log(`🔊 Admin unmuted ${studentId}`);
// // // // // // //   });

// // // // // // //   socket.on("disconnect", () => {
// // // // // // //     const studentId = students.get(socket.id);
// // // // // // //     if (studentId) {
// // // // // // //       io.to("admin-room").emit("student-left", { studentId });
// // // // // // //       students.delete(socket.id);
// // // // // // //     }
// // // // // // //     console.log("Socket disconnected:", socket.id);
// // // // // // //   });
// // // // // // // });

// // // // // // // const PORT = 5000;
// // // // // // // server.listen(PORT, () => {
// // // // // // //   console.log(`🚀 Node Server running on http://localhost:${PORT}`);
// // // // // // // });
// // // // // // // //correct adding admin
// // // // // // const express = require("express");
// // // // // // const http = require("http");
// // // // // // const { Server } = require("socket.io");
// // // // // // const cors = require("cors");

// // // // // // const app = express();
// // // // // // const server = http.createServer(app);

// // // // // // const io = new Server(server, {
// // // // // //   cors: {
// // // // // //     origin: "*",
// // // // // //     methods: ["GET", "POST"],
// // // // // //   },
// // // // // // });

// // // // // // app.use(cors());
// // // // // // app.use(express.json({ limit: "50mb" }));

// // // // // // app.set("socketio", io);

// // // // // // const aiRoutes = require("./routes/aiRoutes");
// // // // // // app.use("/api/ai", aiRoutes);

// // // // // // // ====== STUDENTS DATA ======
// // // // // // const students = new Map(); // socketId -> studentId
// // // // // // const sessionStats = {}; // studentId -> {facesDetected, phoneDetected, phoneCount, voiceDetected, totalViolations}

// // // // // // // ====== SOCKET.IO ======
// // // // // // io.on("connection", (socket) => {
// // // // // //   console.log("New socket connected:", socket.id);

// // // // // //   // =================== STUDENT JOIN ===================
// // // // // //   socket.on("student-join", ({ studentId }) => {
// // // // // //     students.set(socket.id, studentId);
// // // // // //     socket.join(studentId);
// // // // // //     socket.join("students-room");
// // // // // //     console.log(`Student ${studentId} joined room.`);

// // // // // //     // Initialize session stats for this student
// // // // // //     if (!sessionStats[studentId]) {
// // // // // //       sessionStats[studentId] = {
// // // // // //         facesDetected: 0,
// // // // // //         phoneDetected: false,
// // // // // //         phoneCount: 0,
// // // // // //         voiceDetected: false,
// // // // // //         totalViolations: 0,
// // // // // //       };
// // // // // //     }

// // // // // //     // Emit initial stats to admin
// // // // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // // //   });

// // // // // //   // =================== ADMIN JOIN ===================
// // // // // //   socket.on("admin-join", () => {
// // // // // //     socket.join("admin-room");
// // // // // //     console.log("Admin joined monitoring room.");

// // // // // //     // Send current session stats to new admin
// // // // // //     io.to(socket.id).emit("session-stats-update", sessionStats);
// // // // // //   });

// // // // // //   // =================== AI VIOLATION ALERT ===================
// // // // // //   socket.on("ai-violation-alert", (data) => {
// // // // // //     const { studentId, message, facesDetected, phoneDetected, phoneCount } = data;
// // // // // //     console.log(`⚠️ VIOLATION: ${message} from Student ${studentId}`);

// // // // // //     // Update session stats
// // // // // //     if (!sessionStats[studentId]) {
// // // // // //       sessionStats[studentId] = {
// // // // // //         facesDetected: facesDetected || 0,
// // // // // //         phoneDetected: phoneDetected || false,
// // // // // //         phoneCount: phoneCount || 0,
// // // // // //         voiceDetected: false,
// // // // // //         totalViolations: 1,
// // // // // //       };
// // // // // //     } else {
// // // // // //       sessionStats[studentId].facesDetected = facesDetected || sessionStats[studentId].facesDetected;
// // // // // //       sessionStats[studentId].phoneDetected = phoneDetected || sessionStats[studentId].phoneDetected;
// // // // // //       sessionStats[studentId].phoneCount = phoneCount || sessionStats[studentId].phoneCount;
// // // // // //       sessionStats[studentId].totalViolations += 1;
// // // // // //     }

// // // // // //     // Emit to admin
// // // // // //     io.to("admin-room").emit("ai-violation-alert", { studentId, message });
// // // // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // // //   });

// // // // // //   // =================== VOICE VIOLATION ===================
// // // // // //   socket.on("voice-violation", (data) => {
// // // // // //     const { studentId } = data;
// // // // // //     console.log(`🎤 VOICE DETECTED from Student ${studentId}`);

// // // // // //     if (!sessionStats[studentId]) {
// // // // // //       sessionStats[studentId] = {
// // // // // //         facesDetected: 0,
// // // // // //         phoneDetected: false,
// // // // // //         phoneCount: 0,
// // // // // //         voiceDetected: true,
// // // // // //         totalViolations: 1,
// // // // // //       };
// // // // // //     } else {
// // // // // //       sessionStats[studentId].voiceDetected = true;
// // // // // //       sessionStats[studentId].totalViolations += 1;
// // // // // //     }

// // // // // //     io.to("admin-room").emit("ai-violation-alert", {
// // // // // //       studentId,
// // // // // //       message: "Voice detected",
// // // // // //     });

// // // // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // // //   });

// // // // // //   // =================== STUDENT OFFER (WebRTC) ===================
// // // // // //   socket.on("student-offer", ({ studentId, offer }) => {
// // // // // //     io.to("admin-room").emit("student-offer", { studentId, offer });
// // // // // //   });

// // // // // //   socket.on("admin-answer", ({ studentId, answer }) => {
// // // // // //     io.to(studentId).emit("admin-answer", { answer });
// // // // // //   });

// // // // // //   socket.on("student-ice", ({ studentId, candidate }) => {
// // // // // //     io.to("admin-room").emit("student-ice", { studentId, candidate });
// // // // // //   });

// // // // // //   socket.on("admin-ice", ({ studentId, candidate }) => {
// // // // // //     io.to(studentId).emit("admin-ice", { candidate });
// // // // // //   });

// // // // // //   socket.on("student-left", ({ studentId }) => {
// // // // // //     socket.leave(studentId);
// // // // // //     io.to("admin-room").emit("student-left", { studentId });
// // // // // //     console.log(`Student ${studentId} left.`);
// // // // // //   });

// // // // // //   // =================== ADMIN MUTE/UNMUTE ===================
// // // // // //   socket.on("admin-mute-student", ({ studentId }) => {
// // // // // //     io.to(studentId).emit("mute-audio");
// // // // // //     console.log(`🔇 Admin muted ${studentId}`);
// // // // // //   });

// // // // // //   socket.on("admin-unmute-student", ({ studentId }) => {
// // // // // //     io.to(studentId).emit("unmute-audio");
// // // // // //     console.log(`🔊 Admin unmuted ${studentId}`);
// // // // // //   });

// // // // // //   // =================== DISCONNECT ===================
// // // // // //   socket.on("disconnect", () => {
// // // // // //     const studentId = students.get(socket.id);
// // // // // //     if (studentId) {
// // // // // //       io.to("admin-room").emit("student-left", { studentId });
// // // // // //       students.delete(socket.id);
// // // // // //       console.log(`Student ${studentId} disconnected.`);
// // // // // //     }
// // // // // //     console.log("Socket disconnected:", socket.id);
// // // // // //   });
// // // // // // });

// // // // // // // ====== START SERVER ======
// // // // // // const PORT = 5000;
// // // // // // server.listen(PORT, () => {
// // // // // //   console.log(`🚀 Node Server running on http://localhost:${PORT}`);
// // // // // // });
// // // // // // //coming
// // // // // // ==================== server.js ====================
// // // // // const express = require("express");
// // // // // const http = require("http");
// // // // // const { Server } = require("socket.io");
// // // // // const cors = require("cors");

// // // // // const app = express();
// // // // // const server = http.createServer(app);

// // // // // const io = new Server(server, {
// // // // //   cors: { origin: "*", methods: ["GET", "POST"] }
// // // // // });

// // // // // app.use(cors());
// // // // // app.use(express.json({ limit: "50mb" }));

// // // // // app.set("socketio", io);

// // // // // const aiRoutes = require("./routes/aiRoutes");
// // // // // app.use("/api/ai", aiRoutes);

// // // // // const students = new Map();
// // // // // const sessionStats = {};

// // // // // io.on("connection", (socket) => {
// // // // //   console.log("New socket connected:", socket.id);

// // // // //   socket.on("student-join", ({ studentId }) => {
// // // // //     students.set(socket.id, studentId);
// // // // //     socket.join(studentId);
// // // // //     socket.join("students-room");
// // // // //     console.log(`Student ${studentId} joined room.`);

// // // // //     if (!sessionStats[studentId]) {
// // // // //       sessionStats[studentId] = {
// // // // //         facesDetected: 0,
// // // // //         phoneDetected: false,
// // // // //         phoneCount: 0,
// // // // //         voiceDetected: false,
// // // // //         totalViolations: 0,
// // // // //       };
// // // // //     }

// // // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // //   });

// // // // //   socket.on("admin-join", () => {
// // // // //     socket.join("admin-room");
// // // // //     console.log("Admin joined monitoring room.");
// // // // //     io.to(socket.id).emit("session-stats-update", sessionStats);
// // // // //   });

// // // // //   socket.on("ai-violation-alert", (data) => {
// // // // //     const { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected } = data;

// // // // //     if (!sessionStats[studentId]) {
// // // // //       sessionStats[studentId] = {
// // // // //         facesDetected: facesDetected || 0,
// // // // //         phoneDetected: phoneDetected || false,
// // // // //         phoneCount: phoneCount || 0,
// // // // //         voiceDetected: voiceDetected || false,
// // // // //         totalViolations: 1,
// // // // //       };
// // // // //     } else {
// // // // //       sessionStats[studentId].facesDetected = facesDetected ?? sessionStats[studentId].facesDetected;
// // // // //       sessionStats[studentId].phoneDetected = phoneDetected ?? sessionStats[studentId].phoneDetected;
// // // // //       sessionStats[studentId].phoneCount = phoneCount ?? sessionStats[studentId].phoneCount;
// // // // //       sessionStats[studentId].voiceDetected = voiceDetected ?? sessionStats[studentId].voiceDetected;
// // // // //       sessionStats[studentId].totalViolations += 1;
// // // // //     }

// // // // //     io.to("admin-room").emit("ai-violation-alert", { studentId, message });
// // // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // //   });

// // // // //   socket.on("voice-violation", ({ studentId }) => {
// // // // //     if (!sessionStats[studentId]) {
// // // // //       sessionStats[studentId] = {
// // // // //         facesDetected: 0,
// // // // //         phoneDetected: false,
// // // // //         phoneCount: 0,
// // // // //         voiceDetected: true,
// // // // //         totalViolations: 1,
// // // // //       };
// // // // //     } else {
// // // // //       sessionStats[studentId].voiceDetected = true;
// // // // //       sessionStats[studentId].totalViolations += 1;
// // // // //     }

// // // // //     io.to("admin-room").emit("ai-violation-alert", { studentId, message: "Voice detected" });
// // // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // //   });

// // // // //   socket.on("student-offer", ({ studentId, offer }) => { io.to("admin-room").emit("student-offer", { studentId, offer }); });
// // // // //   socket.on("admin-answer", ({ studentId, answer }) => { io.to(studentId).emit("admin-answer", { answer }); });
// // // // //   socket.on("student-ice", ({ studentId, candidate }) => { io.to("admin-room").emit("student-ice", { studentId, candidate }); });
// // // // //   socket.on("admin-ice", ({ studentId, candidate }) => { io.to(studentId).emit("admin-ice", { candidate }); });

// // // // //   socket.on("student-left", ({ studentId }) => {
// // // // //     socket.leave(studentId);
// // // // //     io.to("admin-room").emit("student-left", { studentId });
// // // // //     console.log(`Student ${studentId} left.`);
// // // // //   });

// // // // //   socket.on("admin-mute-student", ({ studentId }) => { io.to(studentId).emit("mute-audio"); console.log(`🔇 Admin muted ${studentId}`); });
// // // // //   socket.on("admin-unmute-student", ({ studentId }) => { io.to(studentId).emit("unmute-audio"); console.log(`🔊 Admin unmuted ${studentId}`); });

// // // // //   socket.on("disconnect", () => {
// // // // //     const studentId = students.get(socket.id);
// // // // //     if (studentId) {
// // // // //       io.to("admin-room").emit("student-left", { studentId });
// // // // //       students.delete(socket.id);
// // // // //       console.log(`Student ${studentId} disconnected.`);
// // // // //     }
// // // // //     console.log("Socket disconnected:", socket.id);
// // // // //   });
// // // // // });

// // // // // const PORT = 5000;
// // // // // server.listen(PORT, () => { console.log(`🚀 Node Server running on http://localhost:${PORT}`); });
// // // // const express = require("express");
// // // // const http = require("http");
// // // // const { Server } = require("socket.io");
// // // // const cors = require("cors");

// // // // const app = express();
// // // // const server = http.createServer(app);

// // // // const io = new Server(server, {
// // // //   cors: {
// // // //     origin: "*",
// // // //     methods: ["GET", "POST"],
// // // //   },
// // // // });

// // // // app.use(cors());
// // // // app.use(express.json({ limit: "50mb" }));

// // // // // ====== STUDENTS DATA ======
// // // // const students = new Map(); // socketId -> studentId
// // // // const sessionStats = {}; // studentId -> {facesDetected, phoneDetected, phoneCount, voiceDetected, totalViolations}

// // // // // ====== SOCKET.IO ======
// // // // io.on("connection", (socket) => {
// // // //   console.log("New socket connected:", socket.id);

// // // //   // =================== STUDENT JOIN ===================
// // // //   socket.on("student-join", ({ studentId }) => {
// // // //     students.set(socket.id, studentId);
// // // //     socket.join(studentId);
// // // //     socket.join("students-room");
// // // //     console.log(`Student ${studentId} joined room.`);

// // // //     if (!sessionStats[studentId]) {
// // // //       sessionStats[studentId] = {
// // // //         facesDetected: 0,
// // // //         phoneDetected: false,
// // // //         phoneCount: 0,
// // // //         voiceDetected: false,
// // // //         totalViolations: 0,
// // // //       };
// // // //     }

// // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // //   });

// // // //   // =================== ADMIN JOIN ===================
// // // //   socket.on("admin-join", () => {
// // // //     socket.join("admin-room");
// // // //     console.log("Admin joined monitoring room.");
// // // //     io.to(socket.id).emit("session-stats-update", sessionStats);
// // // //   });

// // // //   // =================== AI VIOLATION ALERT ===================
// // // //   socket.on("ai-violation-alert", (data) => {
// // // //     const { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected } = data;
// // // //     console.log(`⚠️ VIOLATION: ${message} from Student ${studentId}`);

// // // //     if (!sessionStats[studentId]) {
// // // //       sessionStats[studentId] = {
// // // //         facesDetected: facesDetected || 0,
// // // //         phoneDetected: phoneDetected || false,
// // // //         phoneCount: phoneCount || 0,
// // // //         voiceDetected: voiceDetected || false,
// // // //         totalViolations: 1,
// // // //       };
// // // //     } else {
// // // //       sessionStats[studentId].facesDetected = facesDetected ?? sessionStats[studentId].facesDetected;
// // // //       sessionStats[studentId].phoneDetected = phoneDetected ?? sessionStats[studentId].phoneDetected;
// // // //       sessionStats[studentId].phoneCount = phoneCount ?? sessionStats[studentId].phoneCount;
// // // //       if (voiceDetected) sessionStats[studentId].voiceDetected = true;
// // // //       sessionStats[studentId].totalViolations += 1;
// // // //     }

// // // //     io.to("admin-room").emit("ai-violation-alert", { studentId, message });
// // // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // // //   });

// // // //  // =================== VOICE VIOLATION ===================
// // // // socket.on("voice-violation", ({ studentId }) => {
// // // //   console.log(`🎤 VOICE DETECTED from Student ${studentId}`);

// // // //   if (!sessionStats[studentId]) {
// // // //     sessionStats[studentId] = {
// // // //       facesDetected: 0,
// // // //       phoneDetected: false,
// // // //       phoneCount: 0,
// // // //       voiceDetected: true,
// // // //       totalViolations: 1,
// // // //     };
// // // //   } else {
// // // //     sessionStats[studentId].voiceDetected = true;
// // // //     sessionStats[studentId].totalViolations += 1;
// // // //   }

// // // //   // Include the voiceDetected flag in the alert so front-end updates table
// // // //   io.to("admin-room").emit("ai-violation-alert", {
// // // //     studentId,
// // // //     message: "Voice detected",
// // // //     facesDetected: sessionStats[studentId].facesDetected,
// // // //     phoneDetected: sessionStats[studentId].phoneDetected,
// // // //     phoneCount: sessionStats[studentId].phoneCount,
// // // //     voiceDetected: true,
// // // //   });

// // // //   io.to("admin-room").emit("session-stats-update", sessionStats);
// // // // });

// // // //   // =================== WEBRTC SIGNALING ===================
// // // //   socket.on("student-offer", ({ studentId, offer }) => io.to("admin-room").emit("student-offer", { studentId, offer }));
// // // //   socket.on("admin-answer", ({ studentId, answer }) => io.to(studentId).emit("admin-answer", { answer }));
// // // //   socket.on("student-ice", ({ studentId, candidate }) => io.to("admin-room").emit("student-ice", { studentId, candidate }));
// // // //   socket.on("admin-ice", ({ studentId, candidate }) => io.to(studentId).emit("admin-ice", { candidate }));

// // // //   // =================== STUDENT LEFT ===================
// // // //   socket.on("student-left", ({ studentId }) => {
// // // //     socket.leave(studentId);
// // // //     io.to("admin-room").emit("student-left", { studentId });
// // // //     console.log(`Student ${studentId} left.`);
// // // //   });

// // // //   // =================== ADMIN MUTE/UNMUTE ===================
// // // //   socket.on("admin-mute-student", ({ studentId }) => { io.to(studentId).emit("mute-audio"); console.log(`🔇 Admin muted ${studentId}`); });
// // // //   socket.on("admin-unmute-student", ({ studentId }) => { io.to(studentId).emit("unmute-audio"); console.log(`🔊 Admin unmuted ${studentId}`); });

// // // //   // =================== DISCONNECT ===================
// // // //   socket.on("disconnect", () => {
// // // //     const studentId = students.get(socket.id);
// // // //     if (studentId) {
// // // //       io.to("admin-room").emit("student-left", { studentId });
// // // //       students.delete(socket.id);
// // // //       console.log(`Student ${studentId} disconnected.`);
// // // //     }
// // // //     console.log("Socket disconnected:", socket.id);
// // // //   });
// // // // });

// // // // // ====== START SERVER ======
// // // // const PORT = 5000;
// // // // server.listen(PORT, () => console.log(`🚀 Node Server running on http://localhost:${PORT}`));//correct
// // // const express = require("express");
// // // const http = require("http");
// // // const { Server } = require("socket.io");
// // // const cors = require("cors");

// // // const app = express();
// // // const server = http.createServer(app);

// // // const io = new Server(server, {
// // //   cors: {
// // //     origin: "*",
// // //     methods: ["GET", "POST"],
// // //   },
// // // });

// // // app.use(cors());
// // // app.use(express.json({ limit: "50mb" }));

// // // // ====== STUDENTS DATA ======
// // // const students = new Map(); // socketId -> studentId
// // // const sessionStats = {}; // studentId -> {facesDetected, phoneDetected, phoneCount, voiceDetected, totalViolations}

// // // // ====== SOCKET.IO ======
// // // io.on("connection", (socket) => {
// // //   console.log("New socket connected:", socket.id);

// // //   // =================== STUDENT JOIN ===================
// // //   socket.on("student-join", ({ studentId }) => {
// // //     students.set(socket.id, studentId);
// // //     socket.join(studentId);
// // //     socket.join("students-room");
// // //     console.log(`Student ${studentId} joined room.`);

// // //     if (!sessionStats[studentId]) {
// // //       sessionStats[studentId] = {
// // //         facesDetected: 0,
// // //         phoneDetected: false,
// // //         phoneCount: 0,
// // //         voiceDetected: false,
// // //         totalViolations: 0,
// // //       };
// // //     }

// // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // //   });

// // //   // =================== ADMIN JOIN ===================
// // //   socket.on("admin-join", () => {
// // //     socket.join("admin-room");
// // //     console.log("Admin joined monitoring room.");
// // //     io.to(socket.id).emit("session-stats-update", sessionStats);
// // //   });

// // //   // =================== AI VIOLATION ALERT ===================
// // //   socket.on("ai-violation-alert", (data) => {
// // //     const { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected } = data;
// // //     console.log(`⚠️ VIOLATION: ${message} from Student ${studentId}`);

// // //     if (!sessionStats[studentId]) {
// // //       sessionStats[studentId] = {
// // //         facesDetected: facesDetected || 0,
// // //         phoneDetected: phoneDetected || false,
// // //         phoneCount: phoneCount || 0,
// // //         voiceDetected: voiceDetected || false,
// // //         totalViolations: 1,
// // //       };
// // //     } else {
// // //       sessionStats[studentId].facesDetected = facesDetected ?? sessionStats[studentId].facesDetected;
// // //       sessionStats[studentId].phoneDetected = phoneDetected ?? sessionStats[studentId].phoneDetected;
// // //       sessionStats[studentId].phoneCount = phoneCount ?? sessionStats[studentId].phoneCount;
// // //       if (voiceDetected) sessionStats[studentId].voiceDetected = true;
// // //       sessionStats[studentId].totalViolations += 1;
// // //     }

// // //     io.to("admin-room").emit("ai-violation-alert", { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected });
// // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // //   });

// // //   // =================== VOICE VIOLATION ===================
// // //   socket.on("voice-violation", ({ studentId }) => {
// // //     console.log(`🎤 VOICE DETECTED from Student ${studentId}`);

// // //     if (!sessionStats[studentId]) {
// // //       sessionStats[studentId] = {
// // //         facesDetected: 0,
// // //         phoneDetected: false,
// // //         phoneCount: 0,
// // //         voiceDetected: true,
// // //         totalViolations: 1,
// // //       };
// // //     } else {
// // //       sessionStats[studentId].voiceDetected = true;
// // //       sessionStats[studentId].totalViolations += 1;
// // //     }

// // //     io.to("admin-room").emit("ai-violation-alert", {
// // //       studentId,
// // //       message: "Voice detected",
// // //       facesDetected: sessionStats[studentId].facesDetected,
// // //       phoneDetected: sessionStats[studentId].phoneDetected,
// // //       phoneCount: sessionStats[studentId].phoneCount,
// // //       voiceDetected: true
// // //     });

// // //     io.to("admin-room").emit("session-stats-update", sessionStats);
// // //   });

// // //   // =================== WEBRTC SIGNALING ===================
// // //   socket.on("student-offer", ({ studentId, offer }) => io.to("admin-room").emit("student-offer", { studentId, offer }));
// // //   socket.on("admin-answer", ({ studentId, answer }) => io.to(studentId).emit("admin-answer", { answer }));
// // //   socket.on("student-ice", ({ studentId, candidate }) => io.to("admin-room").emit("student-ice", { studentId, candidate }));
// // //   socket.on("admin-ice", ({ studentId, candidate }) => io.to(studentId).emit("admin-ice", { candidate }));

// // //   // =================== STUDENT LEFT ===================
// // //   socket.on("student-left", ({ studentId }) => {
// // //     socket.leave(studentId);
// // //     io.to("admin-room").emit("student-left", { studentId });
// // //     console.log(`Student ${studentId} left.`);
// // //   });

// // //   // =================== ADMIN MUTE/UNMUTE ===================
// // //   socket.on("admin-mute-student", ({ studentId }) => { io.to(studentId).emit("mute-audio"); console.log(`🔇 Admin muted ${studentId}`); });
// // //   socket.on("admin-unmute-student", ({ studentId }) => { io.to(studentId).emit("unmute-audio"); console.log(`🔊 Admin unmuted ${studentId}`); });

// // //   // =================== DISCONNECT ===================
// // //   socket.on("disconnect", () => {
// // //     const studentId = students.get(socket.id);
// // //     if (studentId) {
// // //       io.to("admin-room").emit("student-left", { studentId });
// // //       students.delete(socket.id);
// // //       console.log(`Student ${studentId} disconnected.`);
// // //     }
// // //     console.log("Socket disconnected:", socket.id);
// // //   });
// // // });

// // // // ====== START SERVER ======
// // // const PORT = 5000;
// // // server.listen(PORT, () => console.log(`🚀 Node Server running on http://localhost:${PORT}`));
// // const express = require("express");
// // const http = require("http");
// // const { Server } = require("socket.io");
// // const cors = require("cors");

// // const app = express();
// // const server = http.createServer(app);

// // const io = new Server(server, {
// //   cors: {
// //     origin: "*",
// //     methods: ["GET", "POST"],
// //   },
// // });

// // app.use(cors());
// // app.use(express.json({ limit: "50mb" }));

// // // ====== STUDENTS DATA ======
// // const students = new Map(); // socketId -> studentId
// // const sessionStats = {}; // studentId -> {facesDetected, phoneDetected, phoneCount, voiceDetected, totalViolations}

// // // ====== SOCKET.IO ======
// // io.on("connection", (socket) => {
// //   console.log("New socket connected:", socket.id);

// //   // =================== STUDENT JOIN ===================
// //   socket.on("student-join", ({ studentId }) => {
// //     students.set(socket.id, studentId);
// //     socket.join(studentId);
// //     socket.join("students-room");
// //     console.log(`Student ${studentId} joined room.`);

// //     if (!sessionStats[studentId]) {
// //       sessionStats[studentId] = {
// //         facesDetected: 0,
// //         phoneDetected: false,
// //         phoneCount: 0,
// //         voiceDetected: false,
// //         totalViolations: 0,
// //       };
// //     }

// //     io.to("admin-room").emit("session-stats-update", sessionStats);
// //   });

// //   // =================== ADMIN JOIN ===================
// //   socket.on("admin-join", () => {
// //     socket.join("admin-room");
// //     console.log("Admin joined monitoring room.");
// //     io.to(socket.id).emit("session-stats-update", sessionStats);
// //   });

// //   // =================== AI VIOLATION ALERT ===================
// //   socket.on("ai-violation-alert", (data) => {
// //     const { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected } = data;
// //     console.log(`⚠️ VIOLATION: ${message} from Student ${studentId}`);

// //     if (!sessionStats[studentId]) {
// //       sessionStats[studentId] = {
// //         facesDetected: facesDetected ?? 0,
// //         phoneDetected: phoneDetected ?? false,
// //         phoneCount: phoneCount ?? 0,
// //         voiceDetected: voiceDetected ?? false,
// //         totalViolations: 1,
// //       };
// //     } else {
// //       // Always update stats properly
// //       sessionStats[studentId].facesDetected = facesDetected ?? 0;
// //       sessionStats[studentId].phoneDetected = phoneDetected ?? false;
// //       sessionStats[studentId].phoneCount = phoneCount ?? 0;
// //       if (voiceDetected) sessionStats[studentId].voiceDetected = true;
// //       sessionStats[studentId].totalViolations += 1;
// //     }

// //     // Broadcast to admins
// //     io.to("admin-room").emit("ai-violation-alert", { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected });
// //     io.to("admin-room").emit("session-stats-update", sessionStats);
// //   });

// //   // =================== VOICE VIOLATION ===================
// //   socket.on("voice-violation", ({ studentId }) => {
// //     console.log(`🎤 VOICE DETECTED from Student ${studentId}`);

// //     if (!sessionStats[studentId]) {
// //       sessionStats[studentId] = {
// //         facesDetected: 0,
// //         phoneDetected: false,
// //         phoneCount: 0,
// //         voiceDetected: true,
// //         totalViolations: 1,
// //       };
// //     } else {
// //       sessionStats[studentId].voiceDetected = true;
// //       sessionStats[studentId].totalViolations += 1;
// //     }

// //     io.to("admin-room").emit("ai-violation-alert", {
// //       studentId,
// //       message: "Voice detected",
// //       facesDetected: sessionStats[studentId].facesDetected,
// //       phoneDetected: sessionStats[studentId].phoneDetected,
// //       phoneCount: sessionStats[studentId].phoneCount,
// //       voiceDetected: true
// //     });

// //     io.to("admin-room").emit("session-stats-update", sessionStats);
// //   });

// //   // =================== WEBRTC SIGNALING ===================
// //   socket.on("student-offer", ({ studentId, offer }) => io.to("admin-room").emit("student-offer", { studentId, offer }));
// //   socket.on("admin-answer", ({ studentId, answer }) => io.to(studentId).emit("admin-answer", { answer }));
// //   socket.on("student-ice", ({ studentId, candidate }) => io.to("admin-room").emit("student-ice", { studentId, candidate }));
// //   socket.on("admin-ice", ({ studentId, candidate }) => io.to(studentId).emit("admin-ice", { candidate }));

// //   // =================== STUDENT LEFT ===================
// //   socket.on("student-left", ({ studentId }) => {
// //     socket.leave(studentId);
// //     io.to("admin-room").emit("student-left", { studentId });
// //     console.log(`Student ${studentId} left.`);
// //   });

// //   // =================== ADMIN MUTE/UNMUTE ===================
// //   socket.on("admin-mute-student", ({ studentId }) => { io.to(studentId).emit("mute-audio"); console.log(`🔇 Admin muted ${studentId}`); });
// //   socket.on("admin-unmute-student", ({ studentId }) => { io.to(studentId).emit("unmute-audio"); console.log(`🔊 Admin unmuted ${studentId}`); });

// //   // =================== DISCONNECT ===================
// //   socket.on("disconnect", () => {
// //     const studentId = students.get(socket.id);
// //     if (studentId) {
// //       io.to("admin-room").emit("student-left", { studentId });
// //       students.delete(socket.id);
// //       console.log(`Student ${studentId} disconnected.`);
// //     }
// //     console.log("Socket disconnected:", socket.id);
// //   });
// // });

// // // ====== START SERVER ======
// // const PORT = 5000;
// // server.listen(PORT, () => console.log(`🚀 Node Server running on http://localhost:${PORT}`));
// // //1
// const express = require("express");
// const http = require("http");
// const { Server } = require("socket.io");
// const cors = require("cors");

// const app = express();
// const server = http.createServer(app);

// const io = new Server(server, {
//   cors: { origin: "*", methods: ["GET", "POST"] },
// });

// app.use(cors());
// app.use(express.json({ limit: "50mb" }));

// const students = new Map(); 
// const sessionStats = {}; 

// io.on("connection", (socket) => {
//   socket.on("student-join", ({ studentId }) => {
//     students.set(socket.id, studentId);
//     socket.join(studentId);
//     socket.join("students-room");

//     if (!sessionStats[studentId]) {
//       sessionStats[studentId] = {
//         facesDetected: 1,
//         phoneDetected: false,
//         phoneCount: 0,
//         voiceDetected: false,
//         totalViolations: 0,
//       };
//     }
//     io.to("admin-room").emit("session-stats-update", sessionStats);
//   });

//   socket.on("admin-join", () => {
//     socket.join("admin-room");
//     io.to(socket.id).emit("session-stats-update", sessionStats);
//   });

//   socket.on("ai-violation-alert", (data) => {
//     const { studentId, message, person_count, phone_detected, voiceDetected } = data;

//     if (sessionStats[studentId]) {
//       // FIXING THE LOOPHOLE: Explicitly mapping AI results to Dashboard keys
//       if (person_count !== undefined) {
//           sessionStats[studentId].facesDetected = person_count;
//       }
      
//       if (phone_detected !== undefined) {
//           sessionStats[studentId].phoneDetected = phone_detected;
//           sessionStats[studentId].phoneCount = phone_detected ? 1 : 0;
//       }

//       if (voiceDetected !== undefined) {
//           sessionStats[studentId].voiceDetected = voiceDetected;
//       }

//       // Increment only if it's an actual violation message
//       if (message && message !== "Normal status" && message !== "Monitoring active") {
//           sessionStats[studentId].totalViolations += 1;
//       }
//     }

//     io.to("admin-room").emit("ai-violation-alert", data);
//     io.to("admin-room").emit("session-stats-update", sessionStats);
//   });

//   // Signal Handlers
//   socket.on("student-offer", (payload) => io.to("admin-room").emit("student-offer", payload));
//   socket.on("admin-answer", (payload) => io.to(payload.studentId).emit("admin-answer", payload));
//   socket.on("student-ice", (payload) => io.to("admin-room").emit("student-ice", payload));
//   socket.on("admin-ice", (payload) => io.to(payload.studentId).emit("admin-ice", payload));

//   socket.on("disconnect", () => {
//     const studentId = students.get(socket.id);
//     if (studentId) {
//       students.delete(socket.id);
//       io.to("admin-room").emit("session-stats-update", sessionStats);
//     }
//   });
// });

// server.listen(5000, () => console.log(`🚀 Server Fixed on Port 5000`));
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json({ limit: "50mb" }));

// ====== STUDENTS DATA ======
const students = new Map(); // socketId -> studentId
const sessionStats = {}; // studentId -> {facesDetected, phoneDetected, phoneCount, voiceDetected, totalViolations}

// ====== SOCKET.IO ======
io.on("connection", (socket) => {
  console.log("New socket connected:", socket.id);

  // =================== STUDENT JOIN (FIXED: PERSISTENCE CHECK) ===================
  socket.on("student-join", ({ studentId }) => {
    students.set(socket.id, studentId);
    socket.join(studentId);
    socket.join("students-room");
    console.log(`Student ${studentId} joined room.`);

    // LOOPHOLE FIX: Only initialize if the student DOES NOT already have stats
    // This prevents the data from resetting to FALSE when the student reconnects or the page refreshes
    if (!sessionStats[studentId]) {
      sessionStats[studentId] = {
        facesDetected: 1,
        phoneDetected: false,
        phoneCount: 0,
        voiceDetected: false,
        totalViolations: 0,
      };
    }

    // Always inform admins of the current state of all students
    io.to("admin-room").emit("session-stats-update", sessionStats);
  });

  // =================== ADMIN JOIN ===================
  socket.on("admin-join", () => {
    socket.join("admin-room");
    console.log("Admin joined monitoring room.");
    io.to(socket.id).emit("session-stats-update", sessionStats);
  });

  // =================== AI VIOLATION ALERT (FIXED: LATCH LOGIC) ===================
  socket.on("ai-violation-alert", (data) => {
    const { studentId, message, facesDetected, phoneDetected, phoneCount, voiceDetected } = data;

    if (sessionStats[studentId]) {
      // 1. Faces: Update normally to show real-time count
      sessionStats[studentId].facesDetected = facesDetected ?? sessionStats[studentId].facesDetected;

      // 2. Phone Latch: If it was EVER true, KEEP it true. Never let it flip back to false.
      if (phoneDetected === true || sessionStats[studentId].phoneDetected === true) {
        sessionStats[studentId].phoneDetected = true;
        sessionStats[studentId].phoneCount = 1; 
      }

      // 3. Voice Latch: If it was EVER true, KEEP it true.
      if (voiceDetected === true || sessionStats[studentId].voiceDetected === true) {
        sessionStats[studentId].voiceDetected = true;
      }

      // 4. Increment violations only for actual alert messages
      if (message && message !== "Normal status" && message !== "Monitoring active" && message !== "Status Update") {
        console.log(`⚠️ VIOLATION: ${message} from Student ${studentId}`);
        sessionStats[studentId].totalViolations += 1;
      }
    }

    // Broadcast the persisted state to admins
    io.to("admin-room").emit("ai-violation-alert", data);
    io.to("admin-room").emit("session-stats-update", sessionStats);
  });

  // =================== VOICE VIOLATION (DIRECT) ===================
  socket.on("voice-violation", ({ studentId }) => {
    if (sessionStats[studentId]) {
      sessionStats[studentId].voiceDetected = true;
      sessionStats[studentId].totalViolations += 1;
      console.log(`🎤 VOICE DETECTED from Student ${studentId}`);
    }
    io.to("admin-room").emit("session-stats-update", sessionStats);
  });

  // =================== WEBRTC SIGNALING ===================
  socket.on("student-offer", ({ studentId, offer }) => io.to("admin-room").emit("student-offer", { studentId, offer }));
  socket.on("admin-answer", ({ studentId, answer }) => io.to(studentId).emit("admin-answer", { answer }));
  socket.on("student-ice", ({ studentId, candidate }) => io.to("admin-room").emit("student-ice", { studentId, candidate }));
  socket.on("admin-ice", ({ studentId, candidate }) => io.to(studentId).emit("admin-ice", { candidate }));

  // =================== STUDENT LEFT ===================
  socket.on("student-left", ({ studentId }) => {
    // We leave the room but DO NOT delete sessionStats[studentId] 
    // so the Admin can still see the violation record after they are gone.
    socket.leave(studentId);
    io.to("admin-room").emit("student-left", { studentId });
    console.log(`Student ${studentId} left.`);
    
    // Broadcast stats again to show they are disconnected but keep their data visible
    io.to("admin-room").emit("session-stats-update", sessionStats);
  });

  // =================== ADMIN MUTE/UNMUTE ===================
  socket.on("admin-mute-student", ({ studentId }) => { io.to(studentId).emit("mute-audio"); });
  socket.on("admin-unmute-student", ({ studentId }) => { io.to(studentId).emit("unmute-audio"); });

  // =================== DISCONNECT ===================
  socket.on("disconnect", () => {
    const studentId = students.get(socket.id);
    if (studentId) {
      students.delete(socket.id);
      console.log(`Student ${studentId} disconnected.`);
      // Data remains in sessionStats for Admin review
    }
  });
});

// ====== START SERVER ======
const PORT = 5000;
server.listen(PORT, () => console.log(`🚀 Persistent Server running on Port ${PORT}`));
//correct one today(admin)