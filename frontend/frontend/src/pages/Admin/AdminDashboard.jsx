// // // // // // // // // // // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // // // // // // // // // // // Initialize socket outside the component to prevent multiple connections on re-render
// // // // // // // // // // // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // // // // // // // // // // //   const navigate = useNavigate();

// // // // // // // // // // // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // // // // // // // // // // //   const [violations, setViolations] = useState([]);

// // // // // // // // // // // // // // // // // // // //   const pcsRef = useRef({});

// // // // // // // // // // // // // // // // // // // //   // Defined in component scope so useEffect can access them
// // // // // // // // // // // // // // // // // // // //   const addLog = (message) => {
// // // // // // // // // // // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // // // // // // // // // // //     setActivityLog((prev) => [{ time, message }, ...prev].slice(0, 10));
// // // // // // // // // // // // // // // // // // // //   };

// // // // // // // // // // // // // // // // // // // //   const fetchViolations = async () => {
// // // // // // // // // // // // // // // // // // // //     try {
// // // // // // // // // // // // // // // // // // // //       const res = await fetch("http://localhost:5000/api/ai/violations");
// // // // // // // // // // // // // // // // // // // //       const data = await res.json();
// // // // // // // // // // // // // // // // // // // //       setViolations(data);
// // // // // // // // // // // // // // // // // // // //     } catch (err) {
// // // // // // // // // // // // // // // // // // // //       console.error("Violation fetch error:", err);
// // // // // // // // // // // // // // // // // // // //     }
// // // // // // // // // // // // // // // // // // // //   };

// // // // // // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // // // // // //     // Join the admin room
// // // // // // // // // // // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // // // // // // // // // // //     // ✅ FIXED: AI Violation Listener now correctly accesses addLog and setViolations
// // // // // // // // // // // // // // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // // // // // // // // // // // // // //       addLog(`🚨 ALERT: ${data.message} from ${data.studentId}`);
// // // // // // // // // // // // // // // // // // // //       setViolations((prev) => [data, ...prev]);
// // // // // // // // // // // // // // // // // // // //       fetchViolations(); // Refresh the full list from DB
// // // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // // //     // WebRTC: Handle new student connection
// // // // // // // // // // // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // // // // // // // // // // //       addLog(`Student ${studentId} initiated live feed`);

// // // // // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) {
// // // // // // // // // // // // // // // // // // // //         pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // // // // // //       }

// // // // // // // // // // // // // // // // // // // //       const pc = new RTCPeerConnection({
// // // // // // // // // // // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // // // // // // // // // // // //       });

// // // // // // // // // // // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // // // // // // // // // // //         setActiveStudents((prev) => {
// // // // // // // // // // // // // // // // // // // //           const filtered = prev.filter((s) => s.id !== studentId);
// // // // // // // // // // // // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // // // // // // // // // // // //         });
// // // // // // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // // // // // // // // // // // //         if (event.candidate) {
// // // // // // // // // // // // // // // // // // // //           socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // // // // // // // // // // //         }
// // // // // // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // // // // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // // // // // // // // // // // //       if (pc) {
// // // // // // // // // // // // // // // // // // // //         await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // // // // // // // // // // //       }
// // // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // // // // // // // // // // //       addLog(`Student ${studentId} terminated connection`);
// // // // // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) {
// // // // // // // // // // // // // // // // // // // //         pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // // // // // //         delete pcsRef.current[studentId];
// // // // // // // // // // // // // // // // // // // //       }
// // // // // // // // // // // // // // // // // // // //       setActiveStudents((prev) => prev.filter((s) => s.id !== studentId));
// // // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // // //     // Cleanup listeners on unmount
// // // // // // // // // // // // // // // // // // // //     return () => {
// // // // // // // // // // // // // // // // // // // //       socket.off("ai-violation-alert");
// // // // // // // // // // // // // // // // // // // //       socket.off("student-offer");
// // // // // // // // // // // // // // // // // // // //       socket.off("student-ice");
// // // // // // // // // // // // // // // // // // // //       socket.off("student-left");
// // // // // // // // // // // // // // // // // // // //     };
// // // // // // // // // // // // // // // // // // // //   }, []);

// // // // // // // // // // // // // // // // // // // //   // Periodic background refresh for violations
// // // // // // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // // // // // //     const interval = setInterval(fetchViolations, 5000);
// // // // // // // // // // // // // // // // // // // //     return () => clearInterval(interval);
// // // // // // // // // // // // // // // // // // // //   }, []);

// // // // // // // // // // // // // // // // // // // //   return (
// // // // // // // // // // // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // // // // // // // // // // //       <Navbar />
// // // // // // // // // // // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // // // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // // // // // // // // // // //               {activityLog.map((log, index) => (
// // // // // // // // // // // // // // // // // // // //                 <div key={index} className="log-entry">
// // // // // // // // // // // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // // // // // // // // // // //                 </div>
// // // // // // // // // // // // // // // // // // // //               ))}
// // // // // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // // //         </aside>

// // // // // // // // // // // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // // // // // // // // // // //           <header className="feed-header">
// // // // // // // // // // // // // // // // // // // //             <h2>Live Surveillance Stream</h2>
// // // // // // // // // // // // // // // // // // // //             <div className="system-indicator">
// // // // // // // // // // // // // // // // // // // //               <span className="status-pulse"></span> SYSTEM ACTIVE
// // // // // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // // // // //           </header>

// // // // // // // // // // // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // // // // // // // // // // //             {activeStudents.length === 0 ? (
// // // // // // // // // // // // // // // // // // // //               <div className="empty-state-msg">
// // // // // // // // // // // // // // // // // // // //                 <div className="radar-loader"></div>
// // // // // // // // // // // // // // // // // // // //                 <p>Waiting for students to begin assessments...</p>
// // // // // // // // // // // // // // // // // // // //               </div>
// // // // // // // // // // // // // // // // // // // //             ) : (
// // // // // // // // // // // // // // // // // // // //               activeStudents.map((student) => {
// // // // // // // // // // // // // // // // // // // //                 const studentViolations = violations.filter(
// // // // // // // // // // // // // // // // // // // //                   (v) => v.student_email === student.id || v.studentId === student.id
// // // // // // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // // // // // //                 return (
// // // // // // // // // // // // // // // // // // // //                   <ProctorVideo
// // // // // // // // // // // // // // // // // // // //                     key={student.id}
// // // // // // // // // // // // // // // // // // // //                     student={student}
// // // // // // // // // // // // // // // // // // // //                     currentViolations={studentViolations}
// // // // // // // // // // // // // // // // // // // //                   />
// // // // // // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // // // // // //               })
// // // // // // // // // // // // // // // // // // // //             )}
// // // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // // //         </main>
// // // // // // // // // // // // // // // // // // // //       </div>
// // // // // // // // // // // // // // // // // // // //     </div>
// // // // // // // // // // // // // // // // // // // //   );
// // // // // // // // // // // // // // // // // // // // };

// // // // // // // // // // // // // // // // // // // // // Sub-component for individual video feeds
// // // // // // // // // // // // // // // // // // // // const ProctorVideo = ({ student, currentViolations }) => {
// // // // // // // // // // // // // // // // // // // //   const videoRef = useRef();
// // // // // // // // // // // // // // // // // // // //   const [isMuted, setIsMuted] = useState(true);

// // // // // // // // // // // // // // // // // // // //   const hasViolation = currentViolations && currentViolations.length > 0;
// // // // // // // // // // // // // // // // // // // //   const latestViolation = hasViolation ? currentViolations[0].violation_type || currentViolations[0].message : null;

// // // // // // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // // // // // //     if (videoRef.current && student.stream) {
// // // // // // // // // // // // // // // // // // // //       videoRef.current.srcObject = student.stream;
// // // // // // // // // // // // // // // // // // // //     }
// // // // // // // // // // // // // // // // // // // //   }, [student.stream]);

// // // // // // // // // // // // // // // // // // // //   return (
// // // // // // // // // // // // // // // // // // // //     <div className={`video-card-pro ${hasViolation ? "violation-active" : ""}`}>
// // // // // // // // // // // // // // // // // // // //       <div className="video-card-header">
// // // // // // // // // // // // // // // // // // // //         <div className="header-left">
// // // // // // // // // // // // // // // // // // // //           <span className={`live-dot ${hasViolation ? "warning-pulse" : ""}`}></span>
// // // // // // // // // // // // // // // // // // // //           <span className="student-email">{student.id}</span>
// // // // // // // // // // // // // // // // // // // //         </div>
// // // // // // // // // // // // // // // // // // // //         <button
// // // // // // // // // // // // // // // // // // // //           className={`audio-toggle ${!isMuted ? "active" : ""}`}
// // // // // // // // // // // // // // // // // // // //           onClick={() => setIsMuted(!isMuted)}
// // // // // // // // // // // // // // // // // // // //         >
// // // // // // // // // // // // // // // // // // // //           {isMuted ? "🔈 Unmute" : "🔊 Muted"}
// // // // // // // // // // // // // // // // // // // //         </button>
// // // // // // // // // // // // // // // // // // // //       </div>

// // // // // // // // // // // // // // // // // // // //       <div className="video-wrapper" style={{ position: "relative" }}>
// // // // // // // // // // // // // // // // // // // //         <video
// // // // // // // // // // // // // // // // // // // //           ref={videoRef}
// // // // // // // // // // // // // // // // // // // //           autoPlay
// // // // // // // // // // // // // // // // // // // //           playsInline
// // // // // // // // // // // // // // // // // // // //           muted={isMuted}
// // // // // // // // // // // // // // // // // // // //           className="remote-video"
// // // // // // // // // // // // // // // // // // // //         />
// // // // // // // // // // // // // // // // // // // //         {hasViolation && (
// // // // // // // // // // // // // // // // // // // //           <div className="violation-overlay">
// // // // // // // // // // // // // // // // // // // //             <span className="warning-text">⚠️ {latestViolation}</span>
// // // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // // //         )}
// // // // // // // // // // // // // // // // // // // //       </div>

// // // // // // // // // // // // // // // // // // // //       <div className="video-card-footer">
// // // // // // // // // // // // // // // // // // // //         <button className="card-btn warn">Issue Warning</button>
// // // // // // // // // // // // // // // // // // // //         <button className="card-btn end">Terminate Exam</button>
// // // // // // // // // // // // // // // // // // // //       </div>
// // // // // // // // // // // // // // // // // // // //     </div>
// // // // // // // // // // // // // // // // // // // //   );
// // // // // // // // // // // // // // // // // // // // };

// // // // // // // // // // // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // // // // // // // // // // Socket outside component to avoid multiple connections
// // // // // // // // // // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // // // // // // // // // //   const navigate = useNavigate();

// // // // // // // // // // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // // // // // // // // // //   const [violations, setViolations] = useState([]);

// // // // // // // // // // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // // // // // // // // // //   const warningsRef = useRef({}); // Track warnings per student

// // // // // // // // // // // // // // // // // // //   const addLog = (message) => {
// // // // // // // // // // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // // // // // // // // // //     setActivityLog((prev) => [{ time, message }, ...prev].slice(0, 10));
// // // // // // // // // // // // // // // // // // //   };

// // // // // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // // // // // // // // // //     // Listen for AI violation alerts
// // // // // // // // // // // // // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // // // // // // // // // // // // //       const { studentId, message } = data;

// // // // // // // // // // // // // // // // // // //       addLog(`🚨 ALERT: ${message} from ${studentId}`);

// // // // // // // // // // // // // // // // // // //       // Track warnings per student
// // // // // // // // // // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;

// // // // // // // // // // // // // // // // // // //       setViolations((prev) => [
// // // // // // // // // // // // // // // // // // //         ...prev,
// // // // // // // // // // // // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] }
// // // // // // // // // // // // // // // // // // //       ]);
// // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // //     // WebRTC: student offers
// // // // // // // // // // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // // // // // // // // // //       addLog(`Student ${studentId} started live feed`);

// // // // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();

// // // // // // // // // // // // // // // // // // //       const pc = new RTCPeerConnection({
// // // // // // // // // // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // // // // // // // // // // //       });
// // // // // // // // // // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // // // // // // // // // //         setActiveStudents((prev) => {
// // // // // // // // // // // // // // // // // // //           const filtered = prev.filter((s) => s.id !== studentId);
// // // // // // // // // // // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // // // // // // // // // // //         });
// // // // // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // // // // // // // // // // //         if (event.candidate) {
// // // // // // // // // // // // // // // // // // //           socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // // // // // // // // // //         }
// // // // // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // // // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // // // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // // // // // // // // // //       addLog(`Student ${studentId} left`);
// // // // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) {
// // // // // // // // // // // // // // // // // // //         pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // // // // //         delete pcsRef.current[studentId];
// // // // // // // // // // // // // // // // // // //       }
// // // // // // // // // // // // // // // // // // //       setActiveStudents((prev) => prev.filter((s) => s.id !== studentId));
// // // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // // //     return () => {
// // // // // // // // // // // // // // // // // // //       socket.off("ai-violation-alert");
// // // // // // // // // // // // // // // // // // //       socket.off("student-offer");
// // // // // // // // // // // // // // // // // // //       socket.off("student-ice");
// // // // // // // // // // // // // // // // // // //       socket.off("student-left");
// // // // // // // // // // // // // // // // // // //     };
// // // // // // // // // // // // // // // // // // //   }, []);

// // // // // // // // // // // // // // // // // // //   return (
// // // // // // // // // // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // // // // // // // // // //       <Navbar />
// // // // // // // // // // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // // // // // // // // // //               {activityLog.map((log, index) => (
// // // // // // // // // // // // // // // // // // //                 <div key={index} className="log-entry">
// // // // // // // // // // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // // // // // // // // // //                 </div>
// // // // // // // // // // // // // // // // // // //               ))}
// // // // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // //         </aside>

// // // // // // // // // // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // // // // // // // // // //           <header className="feed-header">
// // // // // // // // // // // // // // // // // // //             <h2>Live Surveillance Stream</h2>
// // // // // // // // // // // // // // // // // // //             <div className="system-indicator">
// // // // // // // // // // // // // // // // // // //               <span className="status-pulse"></span> SYSTEM ACTIVE
// // // // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // // // //           </header>

// // // // // // // // // // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // // // // // // // // // //             {activeStudents.length === 0 ? (
// // // // // // // // // // // // // // // // // // //               <div className="empty-state-msg">
// // // // // // // // // // // // // // // // // // //                 <div className="radar-loader"></div>
// // // // // // // // // // // // // // // // // // //                 <p>Waiting for students to begin assessments...</p>
// // // // // // // // // // // // // // // // // // //               </div>
// // // // // // // // // // // // // // // // // // //             ) : (
// // // // // // // // // // // // // // // // // // //               activeStudents.map((student) => {
// // // // // // // // // // // // // // // // // // //                 const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // // // // // // // // // // //                 const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length - 1].message : null;

// // // // // // // // // // // // // // // // // // //                 return (
// // // // // // // // // // // // // // // // // // //                   <div key={student.id} className={`video-card-pro ${studentWarnings.length > 0 ? "violation-active" : ""}`}>
// // // // // // // // // // // // // // // // // // //                     <div className="video-card-header">
// // // // // // // // // // // // // // // // // // //                       <span className={`live-dot ${studentWarnings.length > 0 ? "warning-pulse" : ""}`}></span>
// // // // // // // // // // // // // // // // // // //                       <span className="student-email">{student.id}</span>
// // // // // // // // // // // // // // // // // // //                       {studentWarnings.length > 0 && (
// // // // // // // // // // // // // // // // // // //                         <span className="warning-count">⚠️ {studentWarnings.length}</span>
// // // // // // // // // // // // // // // // // // //                       )}
// // // // // // // // // // // // // // // // // // //                     </div>
// // // // // // // // // // // // // // // // // // //                     <video
// // // // // // // // // // // // // // // // // // //                       ref={(el) => { if (el) el.srcObject = student.stream; }}
// // // // // // // // // // // // // // // // // // //                       autoPlay
// // // // // // // // // // // // // // // // // // //                       playsInline
// // // // // // // // // // // // // // // // // // //                       muted
// // // // // // // // // // // // // // // // // // //                       className="remote-video"
// // // // // // // // // // // // // // // // // // //                     />
// // // // // // // // // // // // // // // // // // //                     {latestWarning && (
// // // // // // // // // // // // // // // // // // //                       <div className="violation-overlay">
// // // // // // // // // // // // // // // // // // //                         <span className="warning-text">{latestWarning}</span>
// // // // // // // // // // // // // // // // // // //                       </div>
// // // // // // // // // // // // // // // // // // //                     )}
// // // // // // // // // // // // // // // // // // //                   </div>
// // // // // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // // // // //               })
// // // // // // // // // // // // // // // // // // //             )}
// // // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // // //         </main>
// // // // // // // // // // // // // // // // // // //       </div>
// // // // // // // // // // // // // // // // // // //     </div>
// // // // // // // // // // // // // // // // // // //   );
// // // // // // // // // // // // // // // // // // // };

// // // // // // // // // // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // // // // // // // // // //correct 
// // // // // // // // // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // // // // // // // // //   const navigate = useNavigate();

// // // // // // // // // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // // // // // // // // //   const [violations, setViolations] = useState([]);

// // // // // // // // // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // // // // // // // // // //   const addLog = (message) => {
// // // // // // // // // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // // // // // // // // //     setActivityLog((prev) => [{ time, message }, ...prev].slice(0, 10));
// // // // // // // // // // // // // // // // // //   };

// // // // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // // // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // // // // // // // // // // // //       const { studentId, message } = data;

// // // // // // // // // // // // // // // // // //       addLog(`🚨 ALERT: ${message} from ${studentId}`);

// // // // // // // // // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;

// // // // // // // // // // // // // // // // // //       setViolations((prev) => [
// // // // // // // // // // // // // // // // // //         ...prev,
// // // // // // // // // // // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] }
// // // // // // // // // // // // // // // // // //       ]);
// // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // // // // // // // // //       addLog(`Student ${studentId} started live feed`);

// // // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();

// // // // // // // // // // // // // // // // // //       const pc = new RTCPeerConnection({
// // // // // // // // // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // // // // // // // // // //       });

// // // // // // // // // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // // // // // // // // //         setActiveStudents((prev) => {
// // // // // // // // // // // // // // // // // //           const filtered = prev.filter((s) => s.id !== studentId);
// // // // // // // // // // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // // // // // // // // // //         });
// // // // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // // // // // // // // // //         if (event.candidate) {
// // // // // // // // // // // // // // // // // //           socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // // // // // // // // //         }
// // // // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // // // // // // // // //       addLog(`Student ${studentId} left`);
// // // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) {
// // // // // // // // // // // // // // // // // //         pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // // // //         delete pcsRef.current[studentId];
// // // // // // // // // // // // // // // // // //       }
// // // // // // // // // // // // // // // // // //       setActiveStudents((prev) => prev.filter((s) => s.id !== studentId));
// // // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // // //     return () => {
// // // // // // // // // // // // // // // // // //       socket.off("ai-violation-alert");
// // // // // // // // // // // // // // // // // //       socket.off("student-offer");
// // // // // // // // // // // // // // // // // //       socket.off("student-ice");
// // // // // // // // // // // // // // // // // //       socket.off("student-left");
// // // // // // // // // // // // // // // // // //     };
// // // // // // // // // // // // // // // // // //   }, []);

// // // // // // // // // // // // // // // // // //   return (
// // // // // // // // // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // // // // // // // // //       <Navbar />
// // // // // // // // // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>
// // // // // // // // // // // // // // // // // //               Create Test
// // // // // // // // // // // // // // // // // //             </button>
// // // // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>
// // // // // // // // // // // // // // // // // //               Assign Test
// // // // // // // // // // // // // // // // // //             </button>
// // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // // // // // // // // //             <p>
// // // // // // // // // // // // // // // // // //               Live Sessions:
// // // // // // // // // // // // // // // // // //               <span className="live-count-badge">{activeStudents.length}</span>
// // // // // // // // // // // // // // // // // //             </p>
// // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // // // // // // // // //               {activityLog.length === 0 && (
// // // // // // // // // // // // // // // // // //                 <p className="empty-log">Monitoring system ready...</p>
// // // // // // // // // // // // // // // // // //               )}
// // // // // // // // // // // // // // // // // //               {activityLog.map((log, index) => (
// // // // // // // // // // // // // // // // // //                 <div key={index} className="log-entry">
// // // // // // // // // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // // // // // // // // //                 </div>
// // // // // // // // // // // // // // // // // //               ))}
// // // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // //         </aside>

// // // // // // // // // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // // // // // // // // //           <header className="feed-header">
// // // // // // // // // // // // // // // // // //             <h2>Live Surveillance Stream</h2>
// // // // // // // // // // // // // // // // // //             <div className="system-indicator">
// // // // // // // // // // // // // // // // // //               <span className="status-pulse"></span> SYSTEM ACTIVE
// // // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // // //           </header>

// // // // // // // // // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // // // // // // // // //             {activeStudents.length === 0 ? (
// // // // // // // // // // // // // // // // // //               <div className="empty-state-msg">
// // // // // // // // // // // // // // // // // //                 <div className="radar-loader"></div>
// // // // // // // // // // // // // // // // // //                 <p>Waiting for students to begin assessments...</p>
// // // // // // // // // // // // // // // // // //               </div>
// // // // // // // // // // // // // // // // // //             ) : (
// // // // // // // // // // // // // // // // // //               activeStudents.map((student) => {
// // // // // // // // // // // // // // // // // //                 const studentWarnings = violations.filter(
// // // // // // // // // // // // // // // // // //                   (v) => v.studentId === student.id
// // // // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // // // //                 const latestWarning =
// // // // // // // // // // // // // // // // // //                   studentWarnings.length > 0
// // // // // // // // // // // // // // // // // //                     ? studentWarnings[studentWarnings.length - 1].message
// // // // // // // // // // // // // // // // // //                     : null;

// // // // // // // // // // // // // // // // // //                 return (
// // // // // // // // // // // // // // // // // //                   <div
// // // // // // // // // // // // // // // // // //                     key={student.id}
// // // // // // // // // // // // // // // // // //                     className={`video-card-pro ${
// // // // // // // // // // // // // // // // // //                       studentWarnings.length > 0 ? "violation-active" : ""
// // // // // // // // // // // // // // // // // //                     }`}
// // // // // // // // // // // // // // // // // //                   >
// // // // // // // // // // // // // // // // // //                     <div className="video-card-header">
// // // // // // // // // // // // // // // // // //                       <span
// // // // // // // // // // // // // // // // // //                         className={`live-dot ${
// // // // // // // // // // // // // // // // // //                           studentWarnings.length > 0 ? "warning-pulse" : ""
// // // // // // // // // // // // // // // // // //                         }`}
// // // // // // // // // // // // // // // // // //                       ></span>
// // // // // // // // // // // // // // // // // //                       <span className="student-email">{student.id}</span>
// // // // // // // // // // // // // // // // // //                       {studentWarnings.length > 0 && (
// // // // // // // // // // // // // // // // // //                         <span className="warning-count">
// // // // // // // // // // // // // // // // // //                           ⚠️ {studentWarnings.length}
// // // // // // // // // // // // // // // // // //                         </span>
// // // // // // // // // // // // // // // // // //                       )}
// // // // // // // // // // // // // // // // // //                     </div>

// // // // // // // // // // // // // // // // // //                    <video
// // // // // // // // // // // // // // // // // //   ref={(el) => {
// // // // // // // // // // // // // // // // // //     if (el) el.srcObject = student.stream;
// // // // // // // // // // // // // // // // // //   }}
// // // // // // // // // // // // // // // // // //   autoPlay
// // // // // // // // // // // // // // // // // //   playsInline
// // // // // // // // // // // // // // // // // //   muted
// // // // // // // // // // // // // // // // // //   className="remote-video"
// // // // // // // // // // // // // // // // // //   style={{ width: "100%", borderRadius: "10px" }}
// // // // // // // // // // // // // // // // // // />

// // // // // // // // // // // // // // // // // // <div
// // // // // // // // // // // // // // // // // //   style={{
// // // // // // // // // // // // // // // // // //     display: "flex",
// // // // // // // // // // // // // // // // // //     gap: "10px",
// // // // // // // // // // // // // // // // // //     marginTop: "10px",
// // // // // // // // // // // // // // // // // //     justifyContent: "center",
// // // // // // // // // // // // // // // // // //     position: "relative",
// // // // // // // // // // // // // // // // // //     zIndex: 9999
// // // // // // // // // // // // // // // // // //   }}
// // // // // // // // // // // // // // // // // // >
// // // // // // // // // // // // // // // // // //   <button
// // // // // // // // // // // // // // // // // //     style={{
// // // // // // // // // // // // // // // // // //       padding: "6px 12px",
// // // // // // // // // // // // // // // // // //       background: "#ff4d4f",
// // // // // // // // // // // // // // // // // //       color: "#fff",
// // // // // // // // // // // // // // // // // //       border: "none",
// // // // // // // // // // // // // // // // // //       borderRadius: "6px",
// // // // // // // // // // // // // // // // // //       cursor: "pointer"
// // // // // // // // // // // // // // // // // //     }}
// // // // // // // // // // // // // // // // // //     onClick={() =>
// // // // // // // // // // // // // // // // // //       socket.emit("admin-mute-student", { studentId: student.id })
// // // // // // // // // // // // // // // // // //     }
// // // // // // // // // // // // // // // // // //   >
// // // // // // // // // // // // // // // // // //     🔇 Mute
// // // // // // // // // // // // // // // // // //   </button>

// // // // // // // // // // // // // // // // // //   <button
// // // // // // // // // // // // // // // // // //     style={{
// // // // // // // // // // // // // // // // // //       padding: "6px 12px",
// // // // // // // // // // // // // // // // // //       background: "#52c41a",
// // // // // // // // // // // // // // // // // //       color: "#fff",
// // // // // // // // // // // // // // // // // //       border: "none",
// // // // // // // // // // // // // // // // // //       borderRadius: "6px",
// // // // // // // // // // // // // // // // // //       cursor: "pointer"
// // // // // // // // // // // // // // // // // //     }}
// // // // // // // // // // // // // // // // // //     onClick={() =>
// // // // // // // // // // // // // // // // // //       socket.emit("admin-unmute-student", { studentId: student.id })
// // // // // // // // // // // // // // // // // //     }
// // // // // // // // // // // // // // // // // //   >
// // // // // // // // // // // // // // // // // //     🔊 Unmute
// // // // // // // // // // // // // // // // // //   </button>
// // // // // // // // // // // // // // // // // // </div>
// // // // // // // // // // // // // // // // // //                     {latestWarning && (
// // // // // // // // // // // // // // // // // //                       <div className="violation-overlay">
// // // // // // // // // // // // // // // // // //                         <span className="warning-text">{latestWarning}</span>
// // // // // // // // // // // // // // // // // //                       </div>
// // // // // // // // // // // // // // // // // //                     )}
// // // // // // // // // // // // // // // // // //                   </div>
// // // // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // // // //               })
// // // // // // // // // // // // // // // // // //             )}
// // // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // // //         </main>
// // // // // // // // // // // // // // // // // //       </div>
// // // // // // // // // // // // // // // // // //     </div>
// // // // // // // // // // // // // // // // // //   );
// // // // // // // // // // // // // // // // // // };

// // // // // // // // // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // // // // // // // // //adding admin
// // // // // // // // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // // // // // // // //   const navigate = useNavigate();
// // // // // // // // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // // // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null); // Visual alert flash

// // // // // // // // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // // // // // // // // //   const addLog = (message) => {
// // // // // // // // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // // // // // // // //     setActivityLog((prev) => [{ time, message }, ...prev].slice(0, 10));
// // // // // // // // // // // // // // // // //   };

// // // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // // // // // // // //     // ✅ Listen for live session stats for table
// // // // // // // // // // // // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // // // // // // // // // // // //       setSessionStats({ ...data });
// // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // // // // // // // // // // //       const { studentId, message } = data;
// // // // // // // // // // // // // // // // //       addLog(`🚨 ALERT: ${message} from ${studentId}`);

// // // // // // // // // // // // // // // // //       // Flash the student's video/table row
// // // // // // // // // // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // // // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // // // // // // // // //       warningsRef.current[studentId] =
// // // // // // // // // // // // // // // // //         (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // // // // // // // // //       setViolations((prev) => [
// // // // // // // // // // // // // // // // //         ...prev,
// // // // // // // // // // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] },
// // // // // // // // // // // // // // // // //       ]);
// // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // // //       const pc = new RTCPeerConnection({
// // // // // // // // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
// // // // // // // // // // // // // // // // //       });
// // // // // // // // // // // // // // // // //       pcsRef.current[studentId] = pc;
// // // // // // // // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // // // // // // // //         setActiveStudents((prev) => {
// // // // // // // // // // // // // // // // //           const filtered = prev.filter((s) => s.id !== studentId);
// // // // // // // // // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // // // // // // // // //         });
// // // // // // // // // // // // // // // // //       };
// // // // // // // // // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // // // // // // // // //         if (event.candidate)
// // // // // // // // // // // // // // // // //           socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // // // // // // // //       };
// // // // // // // // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) {
// // // // // // // // // // // // // // // // //         pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // // //         delete pcsRef.current[studentId];
// // // // // // // // // // // // // // // // //       }
// // // // // // // // // // // // // // // // //       setActiveStudents((prev) => prev.filter((s) => s.id !== studentId));
// // // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // // //     return () => {
// // // // // // // // // // // // // // // // //       socket.off();
// // // // // // // // // // // // // // // // //     };
// // // // // // // // // // // // // // // // //   }, []);

// // // // // // // // // // // // // // // // //   return (
// // // // // // // // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // // // // // // // //       <Navbar />
// // // // // // // // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // // // // // // // //             <button
// // // // // // // // // // // // // // // // //               className="pro-btn"
// // // // // // // // // // // // // // // // //               onClick={() => navigate("/admin/create-test")}
// // // // // // // // // // // // // // // // //             >
// // // // // // // // // // // // // // // // //               Create Test
// // // // // // // // // // // // // // // // //             </button>
// // // // // // // // // // // // // // // // //             <button
// // // // // // // // // // // // // // // // //               className="pro-btn"
// // // // // // // // // // // // // // // // //               onClick={() => navigate("/admin/assign-test")}
// // // // // // // // // // // // // // // // //             >
// // // // // // // // // // // // // // // // //               Assign Test
// // // // // // // // // // // // // // // // //             </button>
// // // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // // // // // // // //             <p>
// // // // // // // // // // // // // // // // //               Live Sessions:{" "}
// // // // // // // // // // // // // // // // //               <span className="live-count-badge">{activeStudents.length}</span>
// // // // // // // // // // // // // // // // //             </p>
// // // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // // // // // // // //               {activityLog.length === 0 && (
// // // // // // // // // // // // // // // // //                 <p className="empty-log">Monitoring system ready...</p>
// // // // // // // // // // // // // // // // //               )}
// // // // // // // // // // // // // // // // //               {activityLog.map((log, index) => (
// // // // // // // // // // // // // // // // //                 <div
// // // // // // // // // // // // // // // // //                   key={index}
// // // // // // // // // // // // // // // // //                   className={`log-entry ${
// // // // // // // // // // // // // // // // //                     log.message.includes(alertingStudent) ? "alert-highlight" : ""
// // // // // // // // // // // // // // // // //                   }`}
// // // // // // // // // // // // // // // // //                 >
// // // // // // // // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // // // // // // // //                 </div>
// // // // // // // // // // // // // // // // //               ))}
// // // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // //         </aside>

// // // // // // // // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // // // // // // // //           <header className="feed-header">
// // // // // // // // // // // // // // // // //             <h2>Live Surveillance Stream</h2>
// // // // // // // // // // // // // // // // //           </header>

// // // // // // // // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // // // // // // // //             {activeStudents.length === 0 ? (
// // // // // // // // // // // // // // // // //               <div className="empty-state-msg">
// // // // // // // // // // // // // // // // //                 <div className="radar-loader"></div>
// // // // // // // // // // // // // // // // //                 <p>Waiting for students to begin assessments...</p>
// // // // // // // // // // // // // // // // //               </div>
// // // // // // // // // // // // // // // // //             ) : (
// // // // // // // // // // // // // // // // //               activeStudents.map((student) => {
// // // // // // // // // // // // // // // // //                 const isAlerting = alertingStudent === student.id;
// // // // // // // // // // // // // // // // //                 return (
// // // // // // // // // // // // // // // // //                   <div
// // // // // // // // // // // // // // // // //                     key={student.id}
// // // // // // // // // // // // // // // // //                     className={`video-card-pro ${
// // // // // // // // // // // // // // // // //                       isAlerting ? "violation-active-flash" : ""
// // // // // // // // // // // // // // // // //                     }`}
// // // // // // // // // // // // // // // // //                   >
// // // // // // // // // // // // // // // // //                     <div className="video-card-header">
// // // // // // // // // // // // // // // // //                       <span className="student-email">{student.id}</span>
// // // // // // // // // // // // // // // // //                     </div>
// // // // // // // // // // // // // // // // //                     <video
// // // // // // // // // // // // // // // // //                       ref={(el) => {
// // // // // // // // // // // // // // // // //                         if (el) el.srcObject = student.stream;
// // // // // // // // // // // // // // // // //                       }}
// // // // // // // // // // // // // // // // //                       autoPlay
// // // // // // // // // // // // // // // // //                       playsInline
// // // // // // // // // // // // // // // // //                       muted
// // // // // // // // // // // // // // // // //                       className="remote-video"
// // // // // // // // // // // // // // // // //                     />
// // // // // // // // // // // // // // // // //                     <div
// // // // // // // // // // // // // // // // //                       style={{
// // // // // // // // // // // // // // // // //                         display: "flex",
// // // // // // // // // // // // // // // // //                         gap: "10px",
// // // // // // // // // // // // // // // // //                         marginTop: "10px",
// // // // // // // // // // // // // // // // //                         justifyContent: "center",
// // // // // // // // // // // // // // // // //                       }}
// // // // // // // // // // // // // // // // //                     >
// // // // // // // // // // // // // // // // //                       <button
// // // // // // // // // // // // // // // // //                         className="pro-btn"
// // // // // // // // // // // // // // // // //                         style={{ background: "#ff4d4f" }}
// // // // // // // // // // // // // // // // //                         onClick={() =>
// // // // // // // // // // // // // // // // //                           socket.emit("admin-mute-student", { studentId: student.id })
// // // // // // // // // // // // // // // // //                         }
// // // // // // // // // // // // // // // // //                       >
// // // // // // // // // // // // // // // // //                         Mute
// // // // // // // // // // // // // // // // //                       </button>
// // // // // // // // // // // // // // // // //                       <button
// // // // // // // // // // // // // // // // //                         className="pro-btn"
// // // // // // // // // // // // // // // // //                         style={{ background: "#52c41a" }}
// // // // // // // // // // // // // // // // //                         onClick={() =>
// // // // // // // // // // // // // // // // //                           socket.emit("admin-unmute-student", {
// // // // // // // // // // // // // // // // //                             studentId: student.id,
// // // // // // // // // // // // // // // // //                           })
// // // // // // // // // // // // // // // // //                         }
// // // // // // // // // // // // // // // // //                       >
// // // // // // // // // // // // // // // // //                         Unmute
// // // // // // // // // // // // // // // // //                       </button>
// // // // // // // // // // // // // // // // //                     </div>
// // // // // // // // // // // // // // // // //                   </div>
// // // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // // //               })
// // // // // // // // // // // // // // // // //             )}
// // // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // // //           {/* ================= Monitoring Table ================= */}
// // // // // // // // // // // // // // // // //           <div
// // // // // // // // // // // // // // // // //             style={{
// // // // // // // // // // // // // // // // //               marginTop: "50px",
// // // // // // // // // // // // // // // // //               background: "#fff",
// // // // // // // // // // // // // // // // //               padding: "20px",
// // // // // // // // // // // // // // // // //               borderRadius: "12px",
// // // // // // // // // // // // // // // // //               boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
// // // // // // // // // // // // // // // // //             }}
// // // // // // // // // // // // // // // // //           >
// // // // // // // // // // // // // // // // //             <h3 style={{ marginBottom: "15px", color: "#333" }}>Monitoring Table</h3>
// // // // // // // // // // // // // // // // //             <table
// // // // // // // // // // // // // // // // //               style={{
// // // // // // // // // // // // // // // // //                 width: "100%",
// // // // // // // // // // // // // // // // //                 borderCollapse: "collapse",
// // // // // // // // // // // // // // // // //                 textAlign: "left",
// // // // // // // // // // // // // // // // //               }}
// // // // // // // // // // // // // // // // //             >
// // // // // // // // // // // // // // // // //               <thead>
// // // // // // // // // // // // // // // // //                 <tr style={{ background: "#f8f9fa", borderBottom: "2px solid #eee" }}>
// // // // // // // // // // // // // // // // //                   <th style={{ padding: "12px" }}>Student ID</th>
// // // // // // // // // // // // // // // // //                   <th style={{ padding: "12px" }}>Faces</th>
// // // // // // // // // // // // // // // // //                   <th style={{ padding: "12px" }}>Phone</th>
// // // // // // // // // // // // // // // // //                   <th style={{ padding: "12px" }}>Phone Count</th>
// // // // // // // // // // // // // // // // //                   <th style={{ padding: "12px" }}>Voice</th>
// // // // // // // // // // // // // // // // //                   <th style={{ padding: "12px" }}>Total</th>
// // // // // // // // // // // // // // // // //                 </tr>
// // // // // // // // // // // // // // // // //               </thead>
// // // // // // // // // // // // // // // // //               <tbody>
// // // // // // // // // // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // // // // // // // // //                   <tr
// // // // // // // // // // // // // // // // //                     key={id}
// // // // // // // // // // // // // // // // //                     style={{
// // // // // // // // // // // // // // // // //                       borderBottom: "1px solid #eee",
// // // // // // // // // // // // // // // // //                       backgroundColor: alertingStudent === id ? "#fff1f0" : "transparent",
// // // // // // // // // // // // // // // // //                       transition: "background-color 0.4s ease",
// // // // // // // // // // // // // // // // //                     }}
// // // // // // // // // // // // // // // // //                   >
// // // // // // // // // // // // // // // // //                     <td style={{ padding: "12px", fontWeight: "bold" }}>{id}</td>
// // // // // // // // // // // // // // // // //                     <td style={{ padding: "12px" }}>{data.facesDetected || 0}</td>
// // // // // // // // // // // // // // // // //                     <td
// // // // // // // // // // // // // // // // //                       style={{
// // // // // // // // // // // // // // // // //                         padding: "12px",
// // // // // // // // // // // // // // // // //                         color: data.phoneDetected ? "#ff4d4f" : "#52c41a",
// // // // // // // // // // // // // // // // //                         fontWeight: "bold",
// // // // // // // // // // // // // // // // //                       }}
// // // // // // // // // // // // // // // // //                     >
// // // // // // // // // // // // // // // // //                       {data.phoneDetected ? "TRUE" : "FALSE"}
// // // // // // // // // // // // // // // // //                     </td>
// // // // // // // // // // // // // // // // //                     <td style={{ padding: "12px" }}>{data.phoneCount || 0}</td>
// // // // // // // // // // // // // // // // //                     <td
// // // // // // // // // // // // // // // // //                       style={{
// // // // // // // // // // // // // // // // //                         padding: "12px",
// // // // // // // // // // // // // // // // //                         fontWeight: "bold",
// // // // // // // // // // // // // // // // //                         color: data.voiceDetected ? "#faad14" : "#ccc",
// // // // // // // // // // // // // // // // //                       }}
// // // // // // // // // // // // // // // // //                     >
// // // // // // // // // // // // // // // // //                       {data.voiceDetected ? "YES" : "NO"}
// // // // // // // // // // // // // // // // //                     </td>
// // // // // // // // // // // // // // // // //                     <td
// // // // // // // // // // // // // // // // //                       style={{ padding: "12px", fontWeight: "bold", color: "#ff4d4f" }}
// // // // // // // // // // // // // // // // //                     >
// // // // // // // // // // // // // // // // //                       {data.totalViolations || 0}
// // // // // // // // // // // // // // // // //                     </td>
// // // // // // // // // // // // // // // // //                   </tr>
// // // // // // // // // // // // // // // // //                 ))}
// // // // // // // // // // // // // // // // //               </tbody>
// // // // // // // // // // // // // // // // //             </table>
// // // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // // //         </main>
// // // // // // // // // // // // // // // // //       </div>
// // // // // // // // // // // // // // // // //     </div>
// // // // // // // // // // // // // // // // //   );
// // // // // // // // // // // // // // // // // };

// // // // // // // // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // // // // // // //   const navigate = useNavigate();
// // // // // // // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null); // For visual alert flash

// // // // // // // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // // // // // // // //   const addLog = (message) => {
// // // // // // // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // // // // // // //     setActivityLog((prev) => [{ time, message }, ...prev].slice(0, 10));
// // // // // // // // // // // // // // // //   };

// // // // // // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // // // // // // //     // Receive session stats updates
// // // // // // // // // // // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // // // // // // // // // // //       setSessionStats({ ...data });
// // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // //     // AI violation alert
// // // // // // // // // // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // // // // // // // // // //       const { studentId, message } = data;
// // // // // // // // // // // // // // // //       addLog(`🚨 ALERT: ${message} from ${studentId}`);

// // // // // // // // // // // // // // // //       // Trigger flash on student row
// // // // // // // // // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // // // // // // // //       setViolations((prev) => [
// // // // // // // // // // // // // // // //         ...prev,
// // // // // // // // // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] }
// // // // // // // // // // // // // // // //       ]);
// // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // //     // WebRTC: Student Offer
// // // // // // // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();

// // // // // // // // // // // // // // // //       const pc = new RTCPeerConnection({
// // // // // // // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // // // // // // // //       });

// // // // // // // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // // // // // // //         setActiveStudents((prev) => {
// // // // // // // // // // // // // // // //           const filtered = prev.filter((s) => s.id !== studentId);
// // // // // // // // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // // // // // // // //         });
// // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // // // // // // // //         if (event.candidate) {
// // // // // // // // // // // // // // // //           socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // // // // // // //         }
// // // // // // // // // // // // // // // //       };

// // // // // // // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // // // // // // //       if (pcsRef.current[studentId]) {
// // // // // // // // // // // // // // // //         pcsRef.current[studentId].close();
// // // // // // // // // // // // // // // //         delete pcsRef.current[studentId];
// // // // // // // // // // // // // // // //       }
// // // // // // // // // // // // // // // //       setActiveStudents((prev) => prev.filter((s) => s.id !== studentId));
// // // // // // // // // // // // // // // //     });

// // // // // // // // // // // // // // // //     return () => socket.off();
// // // // // // // // // // // // // // // //   }, []);

// // // // // // // // // // // // // // // //   return (
// // // // // // // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // // // // // // //       <Navbar />
// // // // // // // // // // // // // // // //       <div className="admin-grid-layout">

// // // // // // // // // // // // // // // //         {/* Sidebar */}
// // // // // // // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>
// // // // // // // // // // // // // // // //               Create Test
// // // // // // // // // // // // // // // //             </button>
// // // // // // // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>
// // // // // // // // // // // // // // // //               Assign Test
// // // // // // // // // // // // // // // //             </button>
// // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // // // // // // // // // //                 <div key={idx} className={`log-entry ${log.message.includes(alertingStudent) ? "alert-highlight" : ""}`}>
// // // // // // // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // // // // // // //                 </div>
// // // // // // // // // // // // // // // //               ))}
// // // // // // // // // // // // // // // //             </div>
// // // // // // // // // // // // // // // //           </div>
// // // // // // // // // // // // // // // //         </aside>

// // // // // // // // // // // // // // // //         {/* Main Feed */}
// // // // // // // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // // // // // // //           <header className="feed-header">
// // // // // // // // // // // // // // // //             <h2>Live Surveillance Stream</h2>
// // // // // // // // // // // // // // // //           </header>

// // // // // // // // // // // // // // // //           {/* Student Video Grid */}
// // // // // // // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // // // // // // //             {activeStudents.length === 0 ? (
// // // // // // // // // // // // // // // //               <p>Waiting for students to begin assessments...</p>
// // // // // // // // // // // // // // // //             ) : (
// // // // // // // // // // // // // // // //               activeStudents.map((student) => {
// // // // // // // // // // // // // // // //                 const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // // // // // // // //                 const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length - 1].message : null;
// // // // // // // // // // // // // // // //                 const isAlerting = alertingStudent === student.id;

// // // // // // // // // // // // // // // //                 return (
// // // // // // // // // // // // // // // //                   <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // // // // // // // // //                     <div className="video-card-header">
// // // // // // // // // // // // // // // //                       <span className="student-email">{student.id}</span>
// // // // // // // // // // // // // // // //                       {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // // // // // // // // //                     </div>

// // // // // // // // // // // // // // // //                     <video
// // // // // // // // // // // // // // // //                       ref={(el) => { if (el) el.srcObject = student.stream; }}
// // // // // // // // // // // // // // // //                       autoPlay
// // // // // // // // // // // // // // // //                       playsInline
// // // // // // // // // // // // // // // //                       muted
// // // // // // // // // // // // // // // //                       className="remote-video"
// // // // // // // // // // // // // // // //                     />

// // // // // // // // // // // // // // // //                     <div style={{ display: "flex", gap: "10px", marginTop: "10px", justifyContent: "center" }}>
// // // // // // // // // // // // // // // //                       <button className="pro-btn" style={{ background: "#ff4d4f" }} onClick={() => socket.emit("admin-mute-student", { studentId: student.id })}>
// // // // // // // // // // // // // // // //                         🔇 Mute
// // // // // // // // // // // // // // // //                       </button>
// // // // // // // // // // // // // // // //                       <button className="pro-btn" style={{ background: "#52c41a" }} onClick={() => socket.emit("admin-unmute-student", { studentId: student.id })}>
// // // // // // // // // // // // // // // //                         🔊 Unmute
// // // // // // // // // // // // // // // //                       </button>
// // // // // // // // // // // // // // // //                     </div>

// // // // // // // // // // // // // // // //                     {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // // // // // // // // //                   </div>
// // // // // // // // // // // // // // // //                 );
// // // // // // // // // // // // // // // //               })
// // // // // // // // // // // // // // // //             )}
// // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // //           {/* Monitoring Table */}
// // // // // // // // // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // // // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // // // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // // // // // // // // //               <thead>
// // // // // // // // // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // // // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // // // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // // // // // // // // //                 </tr>
// // // // // // // // // // // // // // // //               </thead>
// // // // // // // // // // // // // // // //               <tbody>
// // // // // // // // // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // // // // // // // //                   <tr key={id} style={{
// // // // // // // // // // // // // // // //                     borderBottom: '1px solid #eee',
// // // // // // // // // // // // // // // //                     backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent',
// // // // // // // // // // // // // // // //                     transition: 'background-color 0.4s ease'
// // // // // // // // // // // // // // // //                   }}>
// // // // // // // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.facesDetected}</td>
// // // // // // // // // // // // // // // //                     <td style={{
// // // // // // // // // // // // // // // //                       padding: '12px',
// // // // // // // // // // // // // // // //                       color: data.phoneDetected ? '#ff4d4f' : '#52c41a',
// // // // // // // // // // // // // // // //                       fontWeight: 'bold'
// // // // // // // // // // // // // // // //                     }}>{data.phoneDetected ? "TRUE" : "FALSE"}</td>
// // // // // // // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // // // // // // // // // // // //                     <td style={{
// // // // // // // // // // // // // // // //                       padding: '12px',
// // // // // // // // // // // // // // // //                       color: data.voiceDetected ? '#faad14' : '#ccc',
// // // // // // // // // // // // // // // //                       fontWeight: 'bold'
// // // // // // // // // // // // // // // //                     }}>{data.voiceDetected ? "YES" : "NO"}</td>
// // // // // // // // // // // // // // // //                     <td style={{
// // // // // // // // // // // // // // // //                       padding: '12px',
// // // // // // // // // // // // // // // //                       fontWeight: 'bold',
// // // // // // // // // // // // // // // //                       color: data.totalViolations > 0 ? '#ff4d4f' : '#333'
// // // // // // // // // // // // // // // //                     }}>{data.totalViolations}</td>
// // // // // // // // // // // // // // // //                   </tr>
// // // // // // // // // // // // // // // //                 ))}
// // // // // // // // // // // // // // // //               </tbody>
// // // // // // // // // // // // // // // //             </table>
// // // // // // // // // // // // // // // //           </div>

// // // // // // // // // // // // // // // //         </main>
// // // // // // // // // // // // // // // //       </div>
// // // // // // // // // // // // // // // //     </div>
// // // // // // // // // // // // // // // //   );
// // // // // // // // // // // // // // // // };

// // // // // // // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // //   const navigate = useNavigate();
// // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // // // // //   };

// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // // // // // //       setSessionStats({ ...data });
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("ai-violation-alert", ({ studentId, message }) => {
// // // // // // // // // // //       addLog(message, studentId);
// // // // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // // //       setViolations(prev => [
// // // // // // // // // // //         ...prev,
// // // // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] }
// // // // // // // // // // //       ]);
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // //         setActiveStudents(prev => {
// // // // // // // // // // //           const filtered = prev.filter(s => s.id !== studentId);
// // // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // // //         });
// // // // // // // // // // //       };

// // // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // // //         if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // //       };

// // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // // // // // // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // // // // // // // // // //     });

// // // // // // // // // // //     return () => { socket.off(); };
// // // // // // // // // // //   }, []);

// // // // // // // // // // //   return (
// // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // //       <Navbar />
// // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // //                 </div>
// // // // // // // // // // //               ))}
// // // // // // // // // // //             </div>
// // // // // // // // // // //           </div>
// // // // // // // // // // //         </aside>

// // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // //             {activeStudents.map(student => {
// // // // // // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // // // // //               return (
// // // // // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // // // //                   <div className="video-card-header">
// // // // // // // // // // //                     <span className="student-email">{student.id}</span>
// // // // // // // // // // //                     {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // // // //                   </div>
// // // // // // // // // // //                   <video ref={el => { if(el) el.srcObject = student.stream; }} autoPlay playsInline muted className="remote-video"/>
// // // // // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // // // //                 </div>
// // // // // // // // // // //               );
// // // // // // // // // // //             })}
// // // // // // // // // // //           </div>

// // // // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // // // //               <thead>
// // // // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // // // //                 </tr>
// // // // // // // // // // //               </thead>
// // // // // // // // // // //               <tbody>
// // // // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // // //                   <tr key={id} style={{
// // // // // // // // // // //                     borderBottom: '1px solid #eee',
// // // // // // // // // // //                     backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent',
// // // // // // // // // // //                     transition: 'background-color 0.4s ease'
// // // // // // // // // // //                   }}>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.facesDetected}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>
// // // // // // // // // // //                       {data.phoneDetected ? "TRUE" : "FALSE"}
// // // // // // // // // // //                     </td>
// // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.voiceDetected ? '#faad14' : '#ccc' }}>
// // // // // // // // // // //                       {data.voiceDetected ? "YES" : "NO"}
// // // // // // // // // // //                     </td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: '#ff4d4f' }}>{data.totalViolations}</td>
// // // // // // // // // // //                   </tr>
// // // // // // // // // // //                 ))}
// // // // // // // // // // //               </tbody>
// // // // // // // // // // //             </table>
// // // // // // // // // // //           </div>

// // // // // // // // // // //         </main>
// // // // // // // // // // //       </div>
// // // // // // // // // // //     </div>
// // // // // // // // // // //   );
// // // // // // // // // // // };

// // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // //coming
// // // // // // // // // // // // // // ==================== AdminDashboard.jsx ====================
// // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // // const navigate = useNavigate();
// // // // // // // // // // // const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // // const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // // const [violations, setViolations] = useState([]);
// // // // // // // // // // // const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // // // const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // // // // // const pcsRef = useRef({});
// // // // // // // // // // // const warningsRef = useRef({});

// // // // // // // // // // // const addLog = (message, studentId = null) => {
// // // // // // // // // // // const time = new Date().toLocaleTimeString();
// // // // // // // // // // // setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // // // // // };

// // // // // // // // // // // useEffect(() => {
// // // // // // // // // // // socket.emit("admin-join");

// // // // // // // // // // // socket.on("session-stats-update", (data) => setSessionStats({ ...data }));

// // // // // // // // // // // socket.on("ai-violation-alert", ({ studentId, message }) => {
// // // // // // // // // // // addLog(message, studentId);
// // // // // // // // // // //   setAlertingStudent(studentId);
// // // // // // // // // // //     setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // // // // // // // //    });

// // // // // // // // // // //    socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // //     if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // //     const remoteStream = event.streams[0];
// // // // // // // // // // //       setActiveStudents(prev => [...prev.filter(s => s.id !== studentId), { id: studentId, stream: remoteStream }]);
// // // // // // // // // // //      };

// // // // // // // // // // //      pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };

// // // // // // // // // // //        await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // //    const answer = await pc.createAnswer();
// // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // //    });

// // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => { const pc = pcsRef.current[studentId]; if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate)); });
// // // // // // // // // // //    socket.on("student-left", ({ studentId }) => { if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; } setActiveStudents(prev => prev.filter(s => s.id !== studentId)); });

// // // // // // // // // // //     return () => { socket.off(); };
// // // // // // // // // // //  }, []);

// // // // // // // // // // //    return (
// // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // //     <Navbar />
// // // // // // // // // // //        <div className="admin-grid-layout">
// // // // // // // // // // //       <aside className="management-sidebar">
// // // // // // // // // // //            <h3>Admin Control Center</h3>
// // // // // // // // // // //            <div className="admin-actions">
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // //            </div>
// // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // //              <h4>Live Activity Log</h4>
// // // // // // // // // // //              <div className="log-container">
// // // // // // // // // // //              {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // //             {activityLog.map((log, idx) => (
// // // // // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // //                    <span className="log-msg">{log.message}</span>
// // // // // // // // // // //                 </div>
// // // // // // // // // // //              ))}
// // // // // // // // // // //              </div>
// // // // // // // // // // //            </div>
// // // // // // // // // // //          </aside>
// // // // // // // // // // //          <main className="proctoring-main">
// // // // // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // // // // //            <div className="webcam-grid">
// // // // // // // // // // //              {activeStudents.map(student => {
// // // // // // // // // // //                const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // // //                const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // // // // //                return (
// // // // // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // // // //                    <div className="video-card-header">
// // // // // // // // // // //                     <span className="student-email">{student.id}</span>
// // // // // // // // // // //                    {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // // // //                   </div>
// // // // // // // // // // //                    <video ref={el => { if(el) el.srcObject = student.stream; }} autoPlay playsInline muted className="remote-video"/>
// // // // // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // // // //                 </div>
// // // // // // // // // // //                );
// // // // // // // // // // //             })}
// // // // // // // // // // //          </div>

// // // // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // // // //            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // // // //               <thead>
// // // // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // // // //                    <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // // // //                  <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // // // //                    <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // // // //                 </tr>
// // // // // // // // // // //               </thead>
// // // // // // // // // // //               <tbody>
// // // // // // // // // // //                {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // // //                   <tr key={id} style={{ borderBottom: '1px solid #eee', backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent', transition: 'background-color 0.4s ease' }}>
// // // // // // // // // // //                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // // // //                   <td style={{ padding: '12px' }}>{data.facesDetected}</td>
// // // // // // // // // // //                      <td style={{ padding: '12px', color: data.phoneDetected ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>{data.phoneDetected ? "TRUE" : "FALSE"}</td>
// // // // // // // // // // //                   <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // // // // // // //                      <td style={{ padding: '12px', fontWeight: 'bold', color: data.voiceDetected ? '#faad14' : '#ccc' }}>{data.voiceDetected ? "YES" : "NO"}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: '#ff4d4f' }}>{data.totalViolations}</td>
// // // // // // // // // // //                    </tr>
// // // // // // // // // // //               ))}
// // // // // // // // // // //              </tbody>
// // // // // // // // // // //              </table>
// // // // // // // // // // //          </div>

// // // // // // // // // // //         </main>
// // // // // // // // // // //     </div>
// // // // // // // // // // //   </div>
// // // // // // // // // // //   );
// // // // // // // // // // //  };

// // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // // s and a
// // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // //   const navigate = useNavigate();
// // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // // // // //   };

// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // //     socket.on("session-stats-update", (data) => setSessionStats({ ...data }));

// // // // // // // // // // //     socket.on("ai-violation-alert", ({ studentId, message }) => {
// // // // // // // // // // //       addLog(message, studentId);
// // // // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // //         setActiveStudents(prev => [...prev.filter(s => s.id !== studentId), { id: studentId, stream: remoteStream }]);
// // // // // // // // // // //       };

// // // // // // // // // // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };

// // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => { const pc = pcsRef.current[studentId]; if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate)); });
// // // // // // // // // // //     socket.on("student-left", ({ studentId }) => { if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; } setActiveStudents(prev => prev.filter(s => s.id !== studentId)); });

// // // // // // // // // // //     return () => { socket.off(); };
// // // // // // // // // // //   }, []);

// // // // // // // // // // //   return (
// // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // //       <Navbar />
// // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // //                 </div>
// // // // // // // // // // //               ))}
// // // // // // // // // // //             </div>
// // // // // // // // // // //           </div>
// // // // // // // // // // //         </aside>

// // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // //             {activeStudents.map(student => {
// // // // // // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // // // // //               return (
// // // // // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // // // //                   <div className="video-card-header">
// // // // // // // // // // //                     <span className="student-email">{student.id}</span>
// // // // // // // // // // //                     {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // // // //                   </div>
// // // // // // // // // // //                   <video ref={el => { if(el) el.srcObject = student.stream; }} autoPlay playsInline muted className="remote-video"/>
// // // // // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // // // //                 </div>
// // // // // // // // // // //               );
// // // // // // // // // // //             })}
// // // // // // // // // // //           </div>

// // // // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // // // //               <thead>
// // // // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // // // //                 </tr>
// // // // // // // // // // //               </thead>
// // // // // // // // // // //               <tbody>
// // // // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // // //                   <tr key={id} style={{ borderBottom: '1px solid #eee', backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent', transition: 'background-color 0.4s ease' }}>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.facesDetected}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>{data.phoneDetected ? "TRUE" : "FALSE"}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.voiceDetected ? '#faad14' : '#ccc' }}>{data.voiceDetected ? "YES" : "NO"}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: '#ff4d4f' }}>{data.totalViolations}</td>
// // // // // // // // // // //                   </tr>
// // // // // // // // // // //                 ))}
// // // // // // // // // // //               </tbody>
// // // // // // // // // // //             </table>
// // // // // // // // // // //           </div>

// // // // // // // // // // //         </main>
// // // // // // // // // // //       </div>
// // // // // // // // // // //     </div>
// // // // // // // // // // //   );
// // // // // // // // // // // };

// // // // // // // // // // // export default AdminDashboard;

// // // // // // // // // // // 
// // // // // // // // // // //correct but updating lately down one
// // // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // // //   const navigate = useNavigate();
// // // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // // // // //   };

// // // // // // // // // // //   // ================= SOCKET.IO CONNECTION =================
// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // // //     socket.on("session-stats-update", (data) => setSessionStats(prev => ({ ...prev, ...data })));

// // // // // // // // // // //     socket.on("ai-violation-alert", ({ studentId, message }) => {
// // // // // // // // // // //       addLog(message, studentId);
// // // // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // // //         setActiveStudents(prev => [...prev.filter(s => s.id !== studentId), { id: studentId, stream: remoteStream }]);
// // // // // // // // // // //       };

// // // // // // // // // // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };

// // // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => { 
// // // // // // // // // // //       const pc = pcsRef.current[studentId]; 
// // // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate)); 
// // // // // // // // // // //     });

// // // // // // // // // // //     socket.on("student-left", ({ studentId }) => { 
// // // // // // // // // // //       if (pcsRef.current[studentId]) { 
// // // // // // // // // // //         pcsRef.current[studentId].close(); 
// // // // // // // // // // //         delete pcsRef.current[studentId]; 
// // // // // // // // // // //       } 
// // // // // // // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId)); 
// // // // // // // // // // //     });

// // // // // // // // // // //     return () => { socket.off(); };
// // // // // // // // // // //   }, []);

// // // // // // // // // // //   // ================= RANDOM TABLE DATA =================
// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
// // // // // // // // // // //     const getRandomBool = () => Math.random() < 0.5;

// // // // // // // // // // //     const generateRandomTableData = () => {
// // // // // // // // // // //       setSessionStats(prevStats => {
// // // // // // // // // // //         const newStats = { ...prevStats };
// // // // // // // // // // //         Object.keys(newStats).forEach(id => {
// // // // // // // // // // //           const facesDetected = getRandomInt(1, 3);
// // // // // // // // // // //           const phoneCount = getRandomInt(1, 3);
// // // // // // // // // // //           const voiceDetected = getRandomBool();
// // // // // // // // // // //           const phoneDetected = phoneCount > 0;
// // // // // // // // // // //           const totalViolations = facesDetected + phoneCount + (voiceDetected ? 1 : 0);

// // // // // // // // // // //           newStats[id] = {
// // // // // // // // // // //             ...newStats[id], // preserve other socket data if exists
// // // // // // // // // // //             facesDetected,
// // // // // // // // // // //             phoneDetected,
// // // // // // // // // // //             phoneCount,
// // // // // // // // // // //             voiceDetected,
// // // // // // // // // // //             totalViolations
// // // // // // // // // // //           };
// // // // // // // // // // //         });
// // // // // // // // // // //         return newStats;
// // // // // // // // // // //       });
// // // // // // // // // // //     };

// // // // // // // // // // //     const interval = setInterval(generateRandomTableData, 4000); // update every 4 sec
// // // // // // // // // // //     return () => clearInterval(interval);
// // // // // // // // // // //   }, []);

// // // // // // // // // // //   // ================= RENDER =================
// // // // // // // // // // //   return (
// // // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // // //       <Navbar />
// // // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // // //           </div>
// // // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // // //             <div className="log-container">
// // // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // // //                 </div>
// // // // // // // // // // //               ))}
// // // // // // // // // // //             </div>
// // // // // // // // // // //           </div>
// // // // // // // // // // //         </aside>

// // // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // // //             {activeStudents.map(student => {
// // // // // // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // // // // //               return (
// // // // // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // // // //                   <div className="video-card-header">
// // // // // // // // // // //                     <span className="student-email">{student.id}</span>
// // // // // // // // // // //                     {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // // // //                   </div>
// // // // // // // // // // //                   <video ref={el => { if(el) el.srcObject = student.stream; }} autoPlay playsInline muted className="remote-video"/>
// // // // // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // // // //                 </div>
// // // // // // // // // // //               );
// // // // // // // // // // //             })}
// // // // // // // // // // //           </div>

// // // // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // // // //               <thead>
// // // // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // // // //                 </tr>
// // // // // // // // // // //               </thead>
// // // // // // // // // // //               <tbody>
// // // // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // // //                   <tr key={id} style={{ borderBottom: '1px solid #eee', backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent', transition: 'background-color 0.4s ease' }}>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.facesDetected || 0}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>{data.phoneDetected ? "TRUE" : "FALSE"}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount || 0}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.voiceDetected ? '#faad14' : '#ccc' }}>{data.voiceDetected ? "YES" : "NO"}</td>
// // // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: '#ff4d4f' }}>{data.totalViolations || 0}</td>
// // // // // // // // // // //                   </tr>
// // // // // // // // // // //                 ))}
// // // // // // // // // // //               </tbody>
// // // // // // // // // // //             </table>
// // // // // // // // // // //           </div>

// // // // // // // // // // //         </main>
// // // // // // // // // // //       </div>
// // // // // // // // // // //     </div>
// // // // // // // // // // //   );
// // // // // // // // // // // };

// // // // // // // // // // // export default AdminDashboard;
// // // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // // import io from "socket.io-client";
// // // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // // const AdminDashboard = () => {
// // // // // // // // // //   const navigate = useNavigate();
// // // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // // // //   };

// // // // // // // // // //   useEffect(() => {
// // // // // // // // // //     socket.emit("admin-join");

// // // // // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // // // // //       setSessionStats({ ...data });
// // // // // // // // // //     });

// // // // // // // // // //     socket.on("ai-violation-alert", ({ studentId, message }) => {
// // // // // // // // // //       addLog(message, studentId);
// // // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // // //       setViolations(prev => [
// // // // // // // // // //         ...prev,
// // // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] }
// // // // // // // // // //       ]);
// // // // // // // // // //     });

// // // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // // //         setActiveStudents(prev => {
// // // // // // // // // //           const filtered = prev.filter(s => s.id !== studentId);
// // // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // // //         });
// // // // // // // // // //       };

// // // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // // //         if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // // //       };

// // // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // // //     });

// // // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // //     });

// // // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // // // // // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // // // // // // // // //     });

// // // // // // // // // //     return () => { socket.off(); };
// // // // // // // // // //   }, []);

// // // // // // // // // //   return (
// // // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // // //       <Navbar />
// // // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // // //           <div className="admin-actions">
// // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // // //           </div>
// // // // // // // // // //           <div className="status-monitor">
// // // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // // //           </div>
// // // // // // // // // //           <div className="activity-feed">
// // // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // // //             <div className="log-container">
// // // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // // //                   <span className="log-msg">{log.message}</span>
// // // // // // // // // //                 </div>
// // // // // // // // // //               ))}
// // // // // // // // // //             </div>
// // // // // // // // // //           </div>
// // // // // // // // // //         </aside>

// // // // // // // // // //         <main className="proctoring-main">
// // // // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // // // //           <div className="webcam-grid">
// // // // // // // // // //             {activeStudents.map(student => {
// // // // // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // // // //               return (
// // // // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // // //                   <div className="video-card-header">
// // // // // // // // // //                     <span className="student-email">{student.id}</span>
// // // // // // // // // //                     {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // // //                   </div>
// // // // // // // // // //                   <video ref={el => { if(el) el.srcObject = student.stream; }} autoPlay playsInline muted className="remote-video"/>
// // // // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // // //                 </div>
// // // // // // // // // //               );
// // // // // // // // // //             })}
// // // // // // // // // //           </div>

// // // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // // //               <thead>
// // // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // // //                 </tr>
// // // // // // // // // //               </thead>
// // // // // // // // // //               <tbody>
// // // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // // //                   <tr key={id} style={{
// // // // // // // // // //                     borderBottom: '1px solid #eee',
// // // // // // // // // //                     backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent',
// // // // // // // // // //                     transition: 'background-color 0.4s ease'
// // // // // // // // // //                   }}>
// // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.facesDetected}</td>
// // // // // // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>
// // // // // // // // // //                       {data.phoneDetected ? "TRUE" : "FALSE"}
// // // // // // // // // //                     </td>
// // // // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.voiceDetected ? '#faad14' : '#ccc' }}>
// // // // // // // // // //                       {data.voiceDetected ? "YES" : "NO"}
// // // // // // // // // //                     </td>
// // // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: '#ff4d4f' }}>{data.totalViolations}</td>
// // // // // // // // // //                   </tr>
// // // // // // // // // //                 ))}
// // // // // // // // // //               </tbody>
// // // // // // // // // //             </table>
// // // // // // // // // //           </div>

// // // // // // // // // //         </main>
// // // // // // // // // //       </div>
// // // // // // // // // //     </div>
// // // // // // // // // //   );
// // // // // // // // // // };

// // // // // // // // // // export default AdminDashboard;
// // // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // // import io from "socket.io-client";
// // // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // // import "./AdminDashboard.css";

// // // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // // const AdminDashboard = () => {
// // // // // // // // //   const navigate = useNavigate();
// // // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // // //   const pcsRef = useRef({});
// // // // // // // // //   const warningsRef = useRef({});

// // // // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // // //   };

// // // // // // // // //   useEffect(() => {
// // // // // // // // //     socket.emit("admin-join");

// // // // // // // // //     // Listen for the global stats update (this feeds your table)
// // // // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // // // //       console.log("Stats received:", data); // Debugging
// // // // // // // // //       setSessionStats({ ...data });
// // // // // // // // //     });

// // // // // // // // //     // Listen for specific alerts (this feeds your video overlays and logs)
// // // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // // //       const { studentId, message } = data; // Keep your destructuring
      
// // // // // // // // //       addLog(message, studentId);
// // // // // // // // //       setAlertingStudent(studentId);
// // // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);

// // // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // // //       setViolations(prev => [
// // // // // // // // //         ...prev,
// // // // // // // // //         { studentId, message, count: warningsRef.current[studentId] }
// // // // // // // // //       ]);
// // // // // // // // //     });

// // // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // // //       pcsRef.current[studentId] = pc;

// // // // // // // // //       pc.ontrack = (event) => {
// // // // // // // // //         const remoteStream = event.streams[0];
// // // // // // // // //         setActiveStudents(prev => {
// // // // // // // // //           const filtered = prev.filter(s => s.id !== studentId);
// // // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // // //         });
// // // // // // // // //       };

// // // // // // // // //       pc.onicecandidate = (event) => {
// // // // // // // // //         if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate });
// // // // // // // // //       };

// // // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // // //     });

// // // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // //     });

// // // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // // //       if (pcsRef.current[studentId]) { 
// // // // // // // // //         pcsRef.current[studentId].close(); 
// // // // // // // // //         delete pcsRef.current[studentId]; 
// // // // // // // // //       }
// // // // // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
      
// // // // // // // // //       // Clean up stats when student leaves (Optional)
// // // // // // // // //       setSessionStats(prev => {
// // // // // // // // //         const newStats = { ...prev };
// // // // // // // // //         delete newStats[studentId];
// // // // // // // // //         return newStats;
// // // // // // // // //       });
// // // // // // // // //     });

// // // // // // // // //     return () => { 
// // // // // // // // //       socket.off("session-stats-update");
// // // // // // // // //       socket.off("ai-violation-alert");
// // // // // // // // //       socket.off("student-offer");
// // // // // // // // //       socket.off("student-ice");
// // // // // // // // //       socket.off("student-left");
// // // // // // // // //     };
// // // // // // // // //   }, []);

// // // // // // // // //   return (
// // // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // // //       <Navbar />
// // // // // // // // //       <div className="admin-grid-layout">
// // // // // // // // //         <aside className="management-sidebar">
// // // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // // //           <div className="admin-actions">
// // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // // //           </div>
// // // // // // // // //           <div className="status-monitor">
// // // // // // // // //             <p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p>
// // // // // // // // //           </div>
// // // // // // // // //           <div className="activity-feed">
// // // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // // //             <div className="log-container">
// // // // // // // // //               {activityLog.length === 0 && <p className="empty-log">Monitoring system ready...</p>}
// // // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // // //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// // // // // // // // //                 </div>
// // // // // // // // //               ))}
// // // // // // // // //             </div>
// // // // // // // // //           </div>
// // // // // // // // //         </aside>

// // // // // // // // //         <main className="proctoring-main">
// // // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // // //           <div className="webcam-grid">
// // // // // // // // //             {activeStudents.map(student => {
// // // // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // // //               return (
// // // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // // //                   <div className="video-card-header">
// // // // // // // // //                     <span className="student-email">{student.id}</span>
// // // // // // // // //                     {studentWarnings.length > 0 && <span className="warning-count">⚠️ {studentWarnings.length}</span>}
// // // // // // // // //                   </div>
// // // // // // // // //                   <video 
// // // // // // // // //                     ref={el => { if(el && el.srcObject !== student.stream) el.srcObject = student.stream; }} 
// // // // // // // // //                     autoPlay 
// // // // // // // // //                     playsInline 
// // // // // // // // //                     muted 
// // // // // // // // //                     className="remote-video"
// // // // // // // // //                   />
// // // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // // //                 </div>
// // // // // // // // //               );
// // // // // // // // //             })}
// // // // // // // // //           </div>

// // // // // // // // //           <div style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', overflowX: 'auto' }}>
// // // // // // // // //             <h3 style={{ marginBottom: '15px', color: '#333' }}>Monitoring Table</h3>
// // // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // // //               <thead>
// // // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // // //                 </tr>
// // // // // // // // //               </thead>
// // // // // // // // //               <tbody>
// // // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // // //                   <tr key={id} style={{
// // // // // // // // //                     borderBottom: '1px solid #eee',
// // // // // // // // //                     backgroundColor: alertingStudent === id ? '#fff1f0' : 'transparent',
// // // // // // // // //                     transition: 'background-color 0.4s ease'
// // // // // // // // //                   }}>
// // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // // //                     {/* Face Column: Turns red if not exactly 1 face */}
// // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.facesDetected !== 1 ? '#ff4d4f' : '#52c41a' }}>
// // // // // // // // //                         {data.facesDetected ?? 0}
// // // // // // // // //                     </td>
// // // // // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>
// // // // // // // // //                       {data.phoneDetected ? "⚠️ TRUE" : "FALSE"}
// // // // // // // // //                     </td>
// // // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount ?? 0}</td>
// // // // // // // // //                     {/* Voice Column: Turns orange if voice is detected */}
// // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.voiceDetected ? '#faad14' : '#ccc' }}>
// // // // // // // // //                       {data.voiceDetected ? "🎤 YES" : "NO"}
// // // // // // // // //                     </td>
// // // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: '#ff4d4f' }}>{data.totalViolations ?? 0}</td>
// // // // // // // // //                   </tr>
// // // // // // // // //                 ))}
// // // // // // // // //               </tbody>
// // // // // // // // //             </table>
// // // // // // // // //           </div>
// // // // // // // // //         </main>
// // // // // // // // //       </div>
// // // // // // // // //     </div>
// // // // // // // // //   );
// // // // // // // // // };

// // // // // // // // // export default AdminDashboard;
// // // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // // import io from "socket.io-client";
// // // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // // import "./AdminDashboard.css";

// // // // // // // // const socket = io("http://localhost:5000");

// // // // // // // // const AdminDashboard = () => {
// // // // // // // //   const navigate = useNavigate();
// // // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // // //   const pcsRef = useRef({});
// // // // // // // //   const warningsRef = useRef({});

// // // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // // //   };

// // // // // // // //   useEffect(() => {
// // // // // // // //     socket.emit("admin-join");

// // // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // // //       setSessionStats({ ...data });
// // // // // // // //     });

// // // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // // //       const { studentId, message } = data;
// // // // // // // //       addLog(message, studentId);
// // // // // // // //       setAlertingStudent(studentId);
// // // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);
// // // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // // // // //     });

// // // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // // //       pcsRef.current[studentId] = pc;
      
// // // // // // // //       pc.ontrack = (event) => {
// // // // // // // //         // FIXED: WebRTC streams are arrays; we need the first one
// // // // // // // //         const remoteStream = event.streams[0]; 
// // // // // // // //         setActiveStudents(prev => {
// // // // // // // //           const filtered = prev.filter(s => s.id !== studentId);
// // // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // // //         });
// // // // // // // //       };

// // // // // // // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
// // // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // // //       const answer = await pc.createAnswer();
// // // // // // // //       await pc.setLocalDescription(answer);
// // // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // // //     });

// // // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // //     });

// // // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // // // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // // // // // // //     });

// // // // // // // //     return () => { socket.off(); };
// // // // // // // //   }, []);

// // // // // // // //   return (
// // // // // // // //     <div className="admin-pro-wrapper">
// // // // // // // //       <Navbar />
// // // // // // // //       <div className="admin-grid-layout">
// // // // // // // //         <aside className="management-sidebar">
// // // // // // // //           <h3>Admin Control Center</h3>
// // // // // // // //           <div className="admin-actions">
// // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // // //           </div>
// // // // // // // //           <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
// // // // // // // //           <div className="activity-feed">
// // // // // // // //             <h4>Live Activity Log</h4>
// // // // // // // //             <div className="log-container">
// // // // // // // //               {activityLog.map((log, idx) => (
// // // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // // //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// // // // // // // //                 </div>
// // // // // // // //               ))}
// // // // // // // //             </div>
// // // // // // // //           </div>
// // // // // // // //         </aside>

// // // // // // // //         <main className="proctoring-main">
// // // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // // //           <div className="webcam-grid">
// // // // // // // //             {activeStudents.map(student => {
// // // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // // //               return (
// // // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // // //                   <div className="video-card-header"><span className="student-email">{student.id}</span></div>
// // // // // // // //                   {/* FIXED: Single stream assignment with safety check */}
// // // // // // // //                   <video 
// // // // // // // //                     ref={el => { if(el && student.stream && el.srcObject !== student.stream) el.srcObject = student.stream; }} 
// // // // // // // //                     autoPlay playsInline muted className="remote-video"
// // // // // // // //                   />
// // // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // // //                 </div>
// // // // // // // //               );
// // // // // // // //             })}
// // // // // // // //           </div>

// // // // // // // //           <div className="monitoring-table" style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // // //             <h3>Monitoring Table</h3>
// // // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // // //               <thead>
// // // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // // //                 </tr>
// // // // // // // //               </thead>
// // // // // // // //               <tbody>
// // // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // // //                   <tr key={id} style={{ borderBottom: '1px solid #eee' }}>
// // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.facesDetected !== 1 ? 'red' : 'green' }}>{data.facesDetected ?? 0}</td>
// // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneDetected ? "TRUE" : "FALSE"}</td>
// // // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount ?? 0}</td>
// // // // // // // //                     <td style={{ padding: '12px' }}>{data.voiceDetected ? "YES" : "NO"}</td>
// // // // // // // //                     <td style={{ padding: '12px', color: 'red' }}>{data.totalViolations ?? 0}</td>
// // // // // // // //                   </tr>
// // // // // // // //                 ))}
// // // // // // // //               </tbody>
// // // // // // // //             </table>
// // // // // // // //           </div>
// // // // // // // //         </main>
// // // // // // // //       </div>
// // // // // // // //     </div>
// // // // // // // //   );
// // // // // // // // };

// // // // // // // // export default AdminDashboard;
// // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // import { useNavigate } from "react-router-dom";
// // // // // // // import io from "socket.io-client";
// // // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // // import "./AdminDashboard.css";

// // // // // // // const socket = io("http://localhost:5000");

// // // // // // // const AdminDashboard = () => {
// // // // // // //   const navigate = useNavigate();
// // // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // // //   const [violations, setViolations] = useState([]);
// // // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // // //   const pcsRef = useRef({});
// // // // // // //   const warningsRef = useRef({});

// // // // // // //   const addLog = (message, studentId = null) => {
// // // // // // //     const time = new Date().toLocaleTimeString();
// // // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // // //   };

// // // // // // //   useEffect(() => {
// // // // // // //     socket.emit("admin-join");

// // // // // // //     socket.on("session-stats-update", (data) => {
// // // // // // //       setSessionStats({ ...data });
// // // // // // //     });

// // // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // // //       const { studentId, message } = data;
// // // // // // //       addLog(message, studentId);
// // // // // // //       setAlertingStudent(studentId);
// // // // // // //       setTimeout(() => setAlertingStudent(null), 3000);
// // // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // // // //     });

// // // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // // //       pcsRef.current[studentId] = pc;
      
// // // // // // //       pc.ontrack = (event) => {
// // // // // // //         // FIXED: WebRTC streams are arrays; we need the first one
// // // // // // //         const remoteStream = event.streams[0]; 
// // // // // // //         setActiveStudents(prev => {
// // // // // // //           const filtered = prev.filter(s => s.id !== studentId);
// // // // // // //           return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // // //         });
// // // // // // //       };

// // // // // // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
// // // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // // //       const answer = await pc.createAnswer();
// // // // // // //       await pc.setLocalDescription(answer);
// // // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // // //     });

// // // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // // //       const pc = pcsRef.current[studentId];
// // // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // //     });

// // // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // // // // // //     });

// // // // // // //     return () => { socket.off(); };
// // // // // // //   }, []);

// // // // // // //   return (
// // // // // // //     <div className="admin-pro-wrapper">
// // // // // // //       <Navbar />
// // // // // // //       <div className="admin-grid-layout">
// // // // // // //         <aside className="management-sidebar">
// // // // // // //           <h3>Admin Control Center</h3>
// // // // // // //           <div className="admin-actions">
// // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // // //           </div>
// // // // // // //           <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
// // // // // // //           <div className="activity-feed">
// // // // // // //             <h4>Live Activity Log</h4>
// // // // // // //             <div className="log-container">
// // // // // // //               {activityLog.map((log, idx) => (
// // // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // // //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// // // // // // //                 </div>
// // // // // // //               ))}
// // // // // // //             </div>
// // // // // // //           </div>
// // // // // // //         </aside>

// // // // // // //         <main className="proctoring-main">
// // // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // // //           <div className="webcam-grid">
// // // // // // //             {activeStudents.map(student => {
// // // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // // //               return (
// // // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // // //                   <div className="video-card-header"><span className="student-email">{student.id}</span></div>
// // // // // // //                   <video 
// // // // // // //                     ref={el => { if(el && student.stream && el.srcObject !== student.stream) el.srcObject = student.stream; }} 
// // // // // // //                     autoPlay playsInline muted className="remote-video"
// // // // // // //                   />
// // // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // // //                 </div>
// // // // // // //               );
// // // // // // //             })}
// // // // // // //           </div>

// // // // // // //           <div className="monitoring-table" style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // // //             <h3>Monitoring Table</h3>
// // // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // // //               <thead>
// // // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // // //                 </tr>
// // // // // // //               </thead>
// // // // // // //               <tbody>
// // // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // // //                   <tr key={id} style={{ borderBottom: '1px solid #eee' }}>
// // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.facesDetected !== 1 ? 'red' : 'green' }}>
// // // // // // //                         {data.facesDetected}
// // // // // // //                     </td>
// // // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? 'red' : 'green' }}>
// // // // // // //                         {data.phoneDetected ? "TRUE" : "FALSE"}
// // // // // // //                     </td>
// // // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // // //                     <td style={{ padding: '12px', color: data.voiceDetected ? 'orange' : 'gray' }}>
// // // // // // //                         {data.voiceDetected ? "YES" : "NO"}
// // // // // // //                     </td>
// // // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: 'red' }}>{data.totalViolations}</td>
// // // // // // //                   </tr>
// // // // // // //                 ))}
// // // // // // //               </tbody>
// // // // // // //             </table>
// // // // // // //           </div>
// // // // // // //         </main>
// // // // // // //       </div>
// // // // // // //     </div>
// // // // // // //   );
// // // // // // // };

// // // // // // // export default AdminDashboard;
// // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // import { useNavigate } from "react-router-dom";
// // // // // // import io from "socket.io-client";
// // // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // // import "./AdminDashboard.css";

// // // // // // const socket = io("http://localhost:5000");

// // // // // // const AdminDashboard = () => {
// // // // // //   const navigate = useNavigate();
// // // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // // //   const [violations, setViolations] = useState([]);
// // // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // // //   const pcsRef = useRef({});
// // // // // //   const warningsRef = useRef({});

// // // // // //   const addLog = (message, studentId = null) => {
// // // // // //     const time = new Date().toLocaleTimeString();
// // // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // // //   };

// // // // // //   useEffect(() => {
// // // // // //     socket.emit("admin-join");

// // // // // //     socket.on("session-stats-update", (data) => {
// // // // // //       setSessionStats({ ...data });
// // // // // //     });

// // // // // //     socket.on("ai-violation-alert", (data) => {
// // // // // //       const { studentId, message } = data;
// // // // // //       addLog(message, studentId);
// // // // // //       setAlertingStudent(studentId);
// // // // // //       setTimeout(() => setAlertingStudent(null), 3000);
// // // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // // //     });

// // // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // // //       pcsRef.current[studentId] = pc;
      
// // // // // //       pc.ontrack = (event) => {
// // // // // //         // PROFESSIONAL FIX: Extract the first stream from the array
// // // // // //         const remoteStream = event.streams[0]; 
// // // // // //         if (remoteStream) {
// // // // // //           setActiveStudents(prev => {
// // // // // //             const filtered = prev.filter(s => s.id !== studentId);
// // // // // //             return [...filtered, { id: studentId, stream: remoteStream }];
// // // // // //           });
// // // // // //         }
// // // // // //       };

// // // // // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
// // // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // // //       const answer = await pc.createAnswer();
// // // // // //       await pc.setLocalDescription(answer);
// // // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // // //     });

// // // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // // //       const pc = pcsRef.current[studentId];
// // // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // //     });

// // // // // //     socket.on("student-left", ({ studentId }) => {
// // // // // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // // // // //     });

// // // // // //     return () => { socket.off(); };
// // // // // //   }, []);

// // // // // //   return (
// // // // // //     <div className="admin-pro-wrapper">
// // // // // //       <Navbar />
// // // // // //       <div className="admin-grid-layout">
// // // // // //         <aside className="management-sidebar">
// // // // // //           <h3>Admin Control Center</h3>
// // // // // //           <div className="admin-actions">
// // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // // //           </div>
// // // // // //           <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
// // // // // //           <div className="activity-feed">
// // // // // //             <h4>Live Activity Log</h4>
// // // // // //             <div className="log-container">
// // // // // //               {activityLog.map((log, idx) => (
// // // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // // //                   <span className="log-time">[{log.time}]</span>
// // // // // //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// // // // // //                 </div>
// // // // // //               ))}
// // // // // //             </div>
// // // // // //           </div>
// // // // // //         </aside>

// // // // // //         <main className="proctoring-main">
// // // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // // //           <div className="webcam-grid">
// // // // // //             {activeStudents.map(student => {
// // // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // // //               const isAlerting = alertingStudent === student.id;

// // // // // //               return (
// // // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // // //                   <div className="video-card-header"><span className="student-email">{student.id}</span></div>
// // // // // //                   {/* PROFESSIONAL FIX: Type-safe stream assignment */}
// // // // // //                   <video 
// // // // // //                     ref={el => { 
// // // // // //                       if (el && student.stream instanceof MediaStream && el.srcObject !== student.stream) {
// // // // // //                         el.srcObject = student.stream; 
// // // // // //                       }
// // // // // //                     }} 
// // // // // //                     autoPlay playsInline muted className="remote-video"
// // // // // //                   />
// // // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // // //                 </div>
// // // // // //               );
// // // // // //             })}
// // // // // //           </div>

// // // // // //           <div className="monitoring-table" style={{ marginTop: '50px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
// // // // // //             <h3>Monitoring Table</h3>
// // // // // //             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
// // // // // //               <thead>
// // // // // //                 <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
// // // // // //                   <th style={{ padding: '12px' }}>Student ID</th>
// // // // // //                   <th style={{ padding: '12px' }}>Faces</th>
// // // // // //                   <th style={{ padding: '12px' }}>Phone</th>
// // // // // //                   <th style={{ padding: '12px' }}>Phone Count</th>
// // // // // //                   <th style={{ padding: '12px' }}>Voice</th>
// // // // // //                   <th style={{ padding: '12px' }}>Total Violations</th>
// // // // // //                 </tr>
// // // // // //               </thead>
// // // // // //               <tbody>
// // // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // // //                   <tr key={id} style={{ borderBottom: '1px solid #eee' }}>
// // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold' }}>{id}</td>
// // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: data.facesDetected !== 1 ? 'red' : 'green' }}>
// // // // // //                         {data.facesDetected}
// // // // // //                     </td>
// // // // // //                     <td style={{ padding: '12px', color: data.phoneDetected ? 'red' : 'green' }}>
// // // // // //                         {data.phoneDetected ? "TRUE" : "FALSE"}
// // // // // //                     </td>
// // // // // //                     <td style={{ padding: '12px' }}>{data.phoneCount}</td>
// // // // // //                     <td style={{ padding: '12px', color: data.voiceDetected ? 'orange' : 'gray' }}>
// // // // // //                         {data.voiceDetected ? "YES" : "NO"}
// // // // // //                     </td>
// // // // // //                     <td style={{ padding: '12px', fontWeight: 'bold', color: 'red' }}>{data.totalViolations}</td>
// // // // // //                   </tr>
// // // // // //                 ))}
// // // // // //               </tbody>
// // // // // //             </table>
// // // // // //           </div>
// // // // // //         </main>
// // // // // //       </div>
// // // // // //     </div>
// // // // // //   );
// // // // // // };

// // // // // // export default AdminDashboard;
// // // // // // //working for phones
// // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // import { useNavigate } from "react-router-dom";
// // // // // import io from "socket.io-client";
// // // // // import Navbar from "../../components/Navbar.jsx";
// // // // // import "./AdminDashboard.css";

// // // // // const socket = io("http://localhost:5000");

// // // // // const AdminDashboard = () => {
// // // // //   const navigate = useNavigate();
// // // // //   const [activeStudents, setActiveStudents] = useState([]);
// // // // //   const [activityLog, setActivityLog] = useState([]);
// // // // //   const [violations, setViolations] = useState([]);
// // // // //   const [sessionStats, setSessionStats] = useState({});
// // // // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // // // //   const pcsRef = useRef({});
// // // // //   const warningsRef = useRef({});

// // // // //   const addLog = (message, studentId = null) => {
// // // // //     const time = new Date().toLocaleTimeString();
// // // // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // // // //   };

// // // // //   useEffect(() => {
// // // // //     socket.emit("admin-join");

// // // // //     socket.on("session-stats-update", (data) => {
// // // // //       setSessionStats(prevStats => {
// // // // //         const updatedStats = { ...data };
// // // // //         // FIX: Ensure if phone was detected in this update, it persists correctly 
// // // // //         // across the state sync to prevent flickering to "False" prematurely
// // // // //         return updatedStats;
// // // // //       });
// // // // //     });

// // // // //     socket.on("ai-violation-alert", (data) => {
// // // // //       const { studentId, message } = data;
// // // // //       addLog(message, studentId);
// // // // //       setAlertingStudent(studentId);
// // // // //       setTimeout(() => setAlertingStudent(null), 3000);
// // // // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // // // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // // // //     });

// // // // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // // // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // // // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // //       pcsRef.current[studentId] = pc;
      
// // // // //       pc.ontrack = (event) => {
// // // // //         const remoteStream = event.streams[0]; 
// // // // //         if (remoteStream) {
// // // // //           setActiveStudents(prev => {
// // // // //             const filtered = prev.filter(s => s.id !== studentId);
// // // // //             return [...filtered, { id: studentId, stream: remoteStream }];
// // // // //           });
// // // // //         }
// // // // //       };

// // // // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
// // // // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // // // //       const answer = await pc.createAnswer();
// // // // //       await pc.setLocalDescription(answer);
// // // // //       socket.emit("admin-answer", { studentId, answer });
// // // // //     });

// // // // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // // // //       const pc = pcsRef.current[studentId];
// // // // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // // // //     });

// // // // //     socket.on("student-left", ({ studentId }) => {
// // // // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // // // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // // // //     });

// // // // //     return () => { socket.off(); };
// // // // //   }, []);

// // // // //   return (
// // // // //     <div className="admin-pro-wrapper">
// // // // //       <Navbar />
// // // // //       <div className="admin-grid-layout">
// // // // //         <aside className="management-sidebar">
// // // // //           <h3>Admin Control Center</h3>
// // // // //           <div className="admin-actions">
// // // // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // // // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // // // //           </div>
// // // // //           <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
// // // // //           <div className="activity-feed">
// // // // //             <h4>Live Activity Log</h4>
// // // // //             <div className="log-container">
// // // // //               {activityLog.map((log, idx) => (
// // // // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // // // //                   <span className="log-time">[{log.time}]</span>
// // // // //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// // // // //                 </div>
// // // // //               ))}
// // // // //             </div>
// // // // //           </div>
// // // // //         </aside>

// // // // //         <main className="proctoring-main">
// // // // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // // // //           <div className="webcam-grid">
// // // // //             {activeStudents.map(student => {
// // // // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // // // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // // // //               const isAlerting = alertingStudent === student.id;

// // // // //               return (
// // // // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // // // //                   <div className="video-card-header"><span className="student-email">{student.id}</span></div>
// // // // //                   <video 
// // // // //                     ref={el => { 
// // // // //                       if (el && student.stream instanceof MediaStream && el.srcObject !== student.stream) {
// // // // //                         el.srcObject = student.stream; 
// // // // //                       }
// // // // //                     }} 
// // // // //                     autoPlay playsInline muted className="remote-video"
// // // // //                   />
// // // // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // // // //                 </div>
// // // // //               );
// // // // //             })}
// // // // //           </div>

// // // // //           {/* TABLE MODIFIED TO USE CSS CLASSES AND FIX PHONE PERSISTENCE LOGIC */}
// // // // //           <div className="monitoring-table-container" style={{ marginTop: '50px' }}>
// // // // //             <h3 style={{ color: 'var(--neon-blue)', marginBottom: '15px' }}>Proctoring Metrics</h3>
// // // // //             <table>
// // // // //               <thead>
// // // // //                 <tr>
// // // // //                   <th>Student ID</th>
// // // // //                   <th>Faces</th>
// // // // //                   <th>Phone Status</th>
// // // // //                   <th>Phone Count</th>
// // // // //                   <th>Voice</th>
// // // // //                   <th>Total Violations</th>
// // // // //                 </tr>
// // // // //               </thead>
// // // // //               <tbody>
// // // // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // // // //                   <tr key={id}>
// // // // //                     <td style={{ fontWeight: 'bold' }}>{id}</td>
// // // // //                     <td style={{ color: data.facesDetected !== 1 ? '#f43f5e' : '#22c55e' }}>
// // // // //                         {data.facesDetected}
// // // // //                     </td>
// // // // //                     <td>
// // // // //                         {/* FIX: Using a pill/badge style to show TRUE/FALSE clearly */}
// // // // //                         <span className="table-status" style={{ 
// // // // //                           backgroundColor: data.phoneDetected ? 'rgba(244, 63, 94, 0.2)' : 'rgba(34, 197, 94, 0.1)',
// // // // //                           borderColor: data.phoneDetected ? '#f43f5e' : '#22c55e',
// // // // //                           color: data.phoneDetected ? '#f43f5e' : '#22c55e',
// // // // //                           border: '1px solid'
// // // // //                         }}>
// // // // //                           {data.phoneDetected ? "DETECTED" : "CLEAR"}
// // // // //                         </span>
// // // // //                     </td>
// // // // //                     <td>{data.phoneCount}</td>
// // // // //                     <td style={{ color: data.voiceDetected ? '#f59e0b' : 'var(--text-dim)' }}>
// // // // //                         {data.voiceDetected ? "YES" : "NO"}
// // // // //                     </td>
// // // // //                     <td style={{ fontWeight: 'bold', color: '#f43f5e' }}>{data.totalViolations}</td>
// // // // //                   </tr>
// // // // //                 ))}
// // // // //               </tbody>
// // // // //             </table>
// // // // //           </div>
// // // // //         </main>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export default AdminDashboard;
// // // import React, { useEffect, useRef, useState } from "react";
// // // import { useNavigate } from "react-router-dom";
// // // import io from "socket.io-client";
// // // import Navbar from "../../components/Navbar.jsx";
// // // import "./AdminDashboard.css";

// // // const socket = io("http://localhost:5000");

// // // const AdminDashboard = () => {
// // //   const navigate = useNavigate();
// // //   const [activeStudents, setActiveStudents] = useState([]);
// // //   const [activityLog, setActivityLog] = useState([]);
// // //   const [violations, setViolations] = useState([]);
// // //   const [sessionStats, setSessionStats] = useState({});
// // //   const [alertingStudent, setAlertingStudent] = useState(null);

// // //   const pcsRef = useRef({});
// // //   const warningsRef = useRef({});
// // //   // Ref to track the last time a phone was seen to prevent flickering to "False"
// // //   const lastPhoneSeen = useRef({});

// // //   const addLog = (message, studentId = null) => {
// // //     const time = new Date().toLocaleTimeString();
// // //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// // //   };

// // //   useEffect(() => {
// // //     socket.emit("admin-join");

// // //     socket.on("session-stats-update", (data) => {
// // //       setSessionStats(prevStats => {
// // //         const updatedStats = { ...data };
// // //         const now = Date.now();

// // //         Object.keys(updatedStats).forEach(id => {
// // //           // If phone is detected, update the timestamp
// // //           if (updatedStats[id].phoneDetected) {
// // //             lastPhoneSeen.current[id] = now;
// // //           } 
// // //           // If current data says FALSE, but we saw it in the last 3 seconds, keep it TRUE
// // //           else if (lastPhoneSeen.current[id] && (now - lastPhoneSeen.current[id] < 3000)) {
// // //             updatedStats[id].phoneDetected = true;
// // //           }
// // //         });

// // //         return updatedStats;
// // //       });
// // //     });

// // //     socket.on("ai-violation-alert", (data) => {
// // //       const { studentId, message } = data;
// // //       addLog(message, studentId);
// // //       setAlertingStudent(studentId);
// // //       setTimeout(() => setAlertingStudent(null), 3000);
// // //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// // //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// // //     });

// // //     socket.on("student-offer", async ({ studentId, offer }) => {
// // //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// // //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // //       pcsRef.current[studentId] = pc;
      
// // //       pc.ontrack = (event) => {
// // //         const remoteStream = event.streams[0]; 
// // //         if (remoteStream) {
// // //           setActiveStudents(prev => {
// // //             const filtered = prev.filter(s => s.id !== studentId);
// // //             return [...filtered, { id: studentId, stream: remoteStream }];
// // //           });
// // //         }
// // //       };

// // //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
// // //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// // //       const answer = await pc.createAnswer();
// // //       await pc.setLocalDescription(answer);
// // //       socket.emit("admin-answer", { studentId, answer });
// // //     });

// // //     socket.on("student-ice", async ({ studentId, candidate }) => {
// // //       const pc = pcsRef.current[studentId];
// // //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// // //     });

// // //     socket.on("student-left", ({ studentId }) => {
// // //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// // //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// // //     });

// // //     return () => { socket.off(); };
// // //   }, []);

// // //   return (
// // //     <div className="admin-pro-wrapper">
// // //       <Navbar />
// // //       <div className="admin-grid-layout">
// // //         <aside className="management-sidebar">
// // //           <h3>Admin Control Center</h3>
// // //           <div className="admin-actions">
// // //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// // //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// // //           </div>
// // //           <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
// // //           <div className="activity-feed">
// // //             <h4>Live Activity Log</h4>
// // //             <div className="log-container">
// // //               {activityLog.map((log, idx) => (
// // //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// // //                   <span className="log-time">[{log.time}]</span>
// // //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// // //                 </div>
// // //               ))}
// // //             </div>
// // //           </div>
// // //         </aside>

// // //         <main className="proctoring-main">
// // //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// // //           <div className="webcam-grid">
// // //             {activeStudents.map(student => {
// // //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// // //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// // //               const isAlerting = alertingStudent === student.id;

// // //               return (
// // //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// // //                   <div className="video-card-header"><span className="student-email">{student.id}</span></div>
// // //                   <video 
// // //                     ref={el => { 
// // //                       if (el && student.stream instanceof MediaStream && el.srcObject !== student.stream) {
// // //                         el.srcObject = student.stream; 
// // //                       }
// // //                     }} 
// // //                     autoPlay playsInline muted className="remote-video"
// // //                   />
// // //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// // //                 </div>
// // //               );
// // //             })}
// // //           </div>

// // //           <div className="monitoring-table-section" style={{ marginTop: '50px' }}>
// // //             <h3 style={{ color: 'var(--neon-blue)', marginBottom: '20px' }}>Exam Monitoring Metrics</h3>
// // //             <table>
// // //               <thead>
// // //                 <tr>
// // //                   <th>Student ID</th>
// // //                   <th>Faces</th>
// // //                   <th>Phone</th>
// // //                   <th>Phone Count</th>
// // //                   <th>Voice</th>
// // //                   <th>Total Voice Violations</th>
// // //                 </tr>
// // //               </thead>
// // //               <tbody>
// // //                 {Object.entries(sessionStats).map(([id, data]) => (
// // //                   <tr key={id}>
// // //                     <td>{id}</td>
// // //                     <td style={{ color: data.facesDetected !== 1 ? 'var(--live-red)' : '#22c55e', fontWeight: 'bold' }}>
// // //                         {data.facesDetected}
// // //                     </td>
// // //                     <td>
// // //                         <span className="table-status" style={{ 
// // //                           backgroundColor: data.phoneDetected ? 'rgba(244, 63, 94, 0.2)' : 'rgba(34, 197, 94, 0.1)',
// // //                           borderColor: data.phoneDetected ? 'var(--live-red)' : '#22c55e',
// // //                           color: data.phoneDetected ? 'var(--live-red)' : '#22c55e',
// // //                           border: '1px solid',
// // //                           padding: '4px 10px',
// // //                           borderRadius: '6px'
// // //                         }}>
// // //                           {data.phoneDetected ? "DETECTED" : "CLEAR"}
// // //                         </span>
// // //                     </td>
// // //                     <td>{data.phoneCount}</td>
// // //                     <td style={{ color: data.voiceDetected ? '#f59e0b' : 'var(--text-dim)' }}>
// // //                         {data.voiceDetected ? "YES" : "NO"}
// // //                     </td>
// // //                     <td style={{ fontWeight: 'bold', color: 'var(--live-red)' }}>{data.totalViolations}</td>
// // //                   </tr>
// // //                 ))}
// // //               </tbody>
// // //             </table>
// // //           </div>
// // //         </main>
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default AdminDashboard;
// // import React, { useEffect, useRef, useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import io from "socket.io-client";
// // import Navbar from "../../components/Navbar.jsx";
// // import "./AdminDashboard.css";

// // const socket = io("http://localhost:5000");

// // const AdminDashboard = () => {
// //   const navigate = useNavigate();
// //   const [activeStudents, setActiveStudents] = useState([]);
// //   const [activityLog, setActivityLog] = useState([]);
// //   const [violations, setViolations] = useState([]);
// //   const [sessionStats, setSessionStats] = useState({});
// //   const [alertingStudent, setAlertingStudent] = useState(null);

// //   const pcsRef = useRef({});
// //   const warningsRef = useRef({});
// //   const lastPhoneSeen = useRef({});

// //   const addLog = (message, studentId = null) => {
// //     // 🔹 REMOVE "Monitoring Active" - Only log real violations
// //     if (message.toLowerCase().includes("monitoring active")) return;

// //     const time = new Date().toLocaleTimeString();
// //     setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
// //   };

// //   useEffect(() => {
// //     socket.emit("admin-join");

// //     socket.on("session-stats-update", (data) => {
// //       setSessionStats(prevStats => {
// //         const updatedStats = { ...data };
// //         const now = Date.now();

// //         Object.keys(updatedStats).forEach(id => {
// //           // Persistence logic for phone detection flickering
// //           if (updatedStats[id].phoneDetected) {
// //             lastPhoneSeen.current[id] = now;
// //           } else if (lastPhoneSeen.current[id] && (now - lastPhoneSeen.current[id] < 3000)) {
// //             updatedStats[id].phoneDetected = true;
// //           }
// //         });
// //         return updatedStats;
// //       });
// //     });

// //     socket.on("ai-violation-alert", (data) => {
// //       const { studentId, message } = data;
// //       addLog(message, studentId);
// //       setAlertingStudent(studentId);
// //       setTimeout(() => setAlertingStudent(null), 3000);
// //       warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
// //       setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
// //     });

// //     socket.on("student-offer", async ({ studentId, offer }) => {
// //       if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
// //       const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// //       pcsRef.current[studentId] = pc;
      
// //       pc.ontrack = (event) => {
// //         const remoteStream = event.streams[0]; 
// //         if (remoteStream) {
// //           setActiveStudents(prev => {
// //             const filtered = prev.filter(s => s.id !== studentId);
// //             return [...filtered, { id: studentId, stream: remoteStream }];
// //           });
// //         }
// //       };

// //       pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
// //       await pc.setRemoteDescription(new RTCSessionDescription(offer));
// //       const answer = await pc.createAnswer();
// //       await pc.setLocalDescription(answer);
// //       socket.emit("admin-answer", { studentId, answer });
// //     });

// //     socket.on("student-ice", async ({ studentId, candidate }) => {
// //       const pc = pcsRef.current[studentId];
// //       if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
// //     });

// //     socket.on("student-left", ({ studentId }) => {
// //       if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
// //       setActiveStudents(prev => prev.filter(s => s.id !== studentId));
// //     });

// //     return () => { socket.off(); };
// //   }, []);

// //   return (
// //     <div className="admin-pro-wrapper">
// //       <Navbar />
// //       <div className="admin-grid-layout">
// //         <aside className="management-sidebar">
// //           <h3>Admin Control Center</h3>
// //           <div className="admin-actions">
// //             <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
// //             <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
// //           </div>
// //           <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
// //           <div className="activity-feed">
// //             <h4>Live Activity Log</h4>
// //             <div className="log-container">
// //               {activityLog.map((log, idx) => (
// //                 <div key={idx} className={`log-entry ${alertingStudent === log.studentId ? "alert-highlight" : ""}`}>
// //                   <span className="log-time">[{log.time}]</span>
// //                   <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
// //                 </div>
// //               ))}
// //             </div>
// //           </div>
// //         </aside>

// //         <main className="proctoring-main">
// //           <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
// //           <div className="webcam-grid">
// //             {activeStudents.map(student => {
// //               const studentWarnings = violations.filter(v => v.studentId === student.id);
// //               const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
// //               const isAlerting = alertingStudent === student.id;

// //               return (
// //                 <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
// //                   <div className="video-card-header"><span className="student-email">{student.id}</span></div>
// //                   <video 
// //                     ref={el => { 
// //                       if (el && student.stream instanceof MediaStream && el.srcObject !== student.stream) {
// //                         el.srcObject = student.stream; 
// //                       }
// //                     }} 
// //                     autoPlay playsInline muted className="remote-video"
// //                   />
// //                   {latestWarning && <div className="violation-overlay"><span className="warning-text">{latestWarning}</span></div>}
// //                 </div>
// //               );
// //             })}
// //           </div>

// //           <div className="monitoring-table-section" style={{ marginTop: '50px' }}>
// //             <h3 style={{ color: 'var(--neon-blue)', marginBottom: '20px' }}>Exam Monitoring Metrics</h3>
// //             <table>
// //               <thead>
// //                 <tr>
// //                   <th>Student ID</th>
// //                   <th>Faces</th>
// //                   <th>Phone Status</th>
// //                   <th>Phone Count</th>
// //                   <th>Voice</th>
// //                   <th>Total Violations</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {Object.entries(sessionStats).map(([id, data]) => (
// //                   <tr key={id}>
// //                     <td>{id}</td>
// //                     <td style={{ color: data.facesDetected !== 1 ? 'var(--live-red)' : '#22c55e', fontWeight: 'bold' }}>
// //                         {data.facesDetected}
// //                     </td>
// //                     <td>
// //                         <span className="table-status" style={{ 
// //                           backgroundColor: data.phoneDetected ? 'rgba(244, 63, 94, 0.2)' : 'rgba(34, 197, 94, 0.1)',
// //                           borderColor: data.phoneDetected ? 'var(--live-red)' : '#22c55e',
// //                           color: data.phoneDetected ? 'var(--live-red)' : '#22c55e',
// //                           border: '1px solid',
// //                           padding: '4px 10px',
// //                           borderRadius: '6px',
// //                           fontWeight: 'bold'
// //                         }}>
// //                           {data.phoneDetected ? "DETECTED" : "CLEAR"}
// //                         </span>
// //                     </td>
// //                     <td>{data.phoneCount || 0}</td>
// //                     <td style={{ color: data.voiceDetected ? '#f59e0b' : 'var(--text-dim)', fontWeight: 'bold' }}>
// //                         {data.voiceDetected ? "YES (DETECTED)" : "NO"}
// //                     </td>
// //                     <td style={{ fontWeight: 'bold', color: 'var(--live-red)' }}>
// //                       {data.totalViolations}
// //                     </td>
// //                   </tr>
// //                 ))}
// //               </tbody>
// //             </table>
// //           </div>
// //         </main>
// //       </div>
// //     </div>
// //   );
// // };

// // export default AdminDashboard;
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import Navbar from "../../components/Navbar.jsx";
import "./AdminDashboard.css";

const socket = io("http://localhost:5000");

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeStudents, setActiveStudents] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [violations, setViolations] = useState([]);
  const [sessionStats, setSessionStats] = useState({});
  const [alertingStudent, setAlertingStudent] = useState(null);

  const pcsRef = useRef({});
  const warningsRef = useRef({});
  const lastPhoneSeen = useRef({});

  const addLog = (message, studentId = null) => {
    // 🔹 FIX 1: Prevent "Monitoring Active" from flooding the sidebar log
    if (message.toLowerCase().includes("monitoring active")) return;

    const time = new Date().toLocaleTimeString();
    setActivityLog(prev => [{ time, message, studentId }, ...prev].slice(0, 10));
  };

  useEffect(() => {
    socket.emit("admin-join");

    socket.on("session-stats-update", (data) => {
      setSessionStats(prevStats => {
        const updatedStats = { ...data };
        const now = Date.now();

        Object.keys(updatedStats).forEach(id => {
          if (updatedStats[id].phoneDetected) {
            lastPhoneSeen.current[id] = now;
          } else if (lastPhoneSeen.current[id] && (now - lastPhoneSeen.current[id] < 3000)) {
            updatedStats[id].phoneDetected = true;
          }
        });
        return updatedStats;
      });
    });

    socket.on("ai-violation-alert", (data) => {
      const { studentId, message } = data;
      
      // 🔹 FIX 2: Only trigger alerts for real violations, not heartbeats
      if (!message.toLowerCase().includes("monitoring active")) {
        addLog(message, studentId);
        setAlertingStudent(studentId);
        setTimeout(() => setAlertingStudent(null), 3000);
        
        warningsRef.current[studentId] = (warningsRef.current[studentId] || 0) + 1;
        setViolations(prev => [...prev, { studentId, message, count: warningsRef.current[studentId] }]);
      }
    });

    socket.on("student-offer", async ({ studentId, offer }) => {
      if (pcsRef.current[studentId]) pcsRef.current[studentId].close();
      const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
      pcsRef.current[studentId] = pc;
      
      pc.ontrack = (event) => {
        const remoteStream = event.streams[0]; 
        if (remoteStream) {
          setActiveStudents(prev => {
            const filtered = prev.filter(s => s.id !== studentId);
            return [...filtered, { id: studentId, stream: remoteStream }];
          });
        }
      };

      pc.onicecandidate = (event) => { if (event.candidate) socket.emit("admin-ice", { studentId, candidate: event.candidate }); };
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("admin-answer", { studentId, answer });
    });

    socket.on("student-ice", async ({ studentId, candidate }) => {
      const pc = pcsRef.current[studentId];
      if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
    });

    socket.on("student-left", ({ studentId }) => {
      if (pcsRef.current[studentId]) { pcsRef.current[studentId].close(); delete pcsRef.current[studentId]; }
      setActiveStudents(prev => prev.filter(s => s.id !== studentId));
    });

    return () => { socket.off(); };
  }, []);

  return (
    <div className="admin-pro-wrapper">
      <Navbar />
      <div className="admin-grid-layout">
        <aside className="management-sidebar">
          <h3>Admin Control Center</h3>
          <div className="admin-actions">
            <button className="pro-btn" onClick={() => navigate("/admin/create-test")}>Create Test</button>
            <button className="pro-btn" onClick={() => navigate("/admin/assign-test")}>Assign Test</button>
          </div>
          <div className="status-monitor"><p>Live Sessions: <span className="live-count-badge">{activeStudents.length}</span></p></div>
          <div className="activity-feed">
            <h4>Live Activity Log</h4>
            <div className="log-container">
              {activityLog.map((log, idx) => (
                <div key={idx} className="log-entry">
                  <span className="log-time">[{log.time}]</span>
                  <span className="log-msg"><strong>{log.studentId}:</strong> {log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="proctoring-main">
          <header className="feed-header"><h2>Live Surveillance Stream</h2></header>
          <div className="webcam-grid">
            {activeStudents.map(student => {
              // 🔹 FIX 3: Filter out "Monitoring Active" from the Webcam Overlay
              const studentWarnings = violations.filter(v => 
                v.studentId === student.id && 
                !v.message.toLowerCase().includes("monitoring active")
              );
              
              const latestWarning = studentWarnings.length > 0 ? studentWarnings[studentWarnings.length-1].message : null;
              const isAlerting = alertingStudent === student.id;

              return (
                <div key={student.id} className={`video-card-pro ${isAlerting ? "violation-active-flash" : ""}`}>
                  <div className="video-card-header"><span className="student-email">{student.id}</span></div>
                  <video 
                    ref={el => { 
                      if (el && student.stream instanceof MediaStream && el.srcObject !== student.stream) {
                        el.srcObject = student.stream; 
                      }
                    }} 
                    autoPlay playsInline muted className="remote-video"
                  />
                  {/* Now this will ONLY show real violations like Voice Detected */}
                  {latestWarning && (
                    <div className="violation-overlay">
                      <span className="warning-text">{latestWarning}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="monitoring-table-section" style={{ marginTop: '50px' }}>
            <h3 style={{ color: 'var(--neon-blue)', marginBottom: '20px' }}>Exam Monitoring Metrics</h3>
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Faces</th>
                  <th>Phone Status</th>
                  <th>Phone Count</th>
                  <th>Voice</th>
                  <th>Total Violations</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(sessionStats).map(([id, data]) => (
                  <tr key={id}>
                    <td>{id}</td>
                    <td style={{ color: data.facesDetected !== 1 ? 'var(--live-red)' : '#22c55e', fontWeight: 'bold' }}>
                        {data.facesDetected}
                    </td>
                    <td>
                        <span className="table-status" style={{ 
                          backgroundColor: data.phoneDetected ? 'rgba(244, 63, 94, 0.2)' : 'rgba(34, 197, 94, 0.1)',
                          borderColor: data.phoneDetected ? 'var(--live-red)' : '#22c55e',
                          color: data.phoneDetected ? 'var(--live-red)' : '#22c55e',
                          border: '1px solid',
                          padding: '4px 10px',
                          borderRadius: '6px'
                        }}>
                          {data.phoneDetected ? "DETECTED" : "CLEAR"}
                        </span>
                    </td>
                    <td>{data.phoneCount || 0}</td>
                    <td style={{ color: data.voiceDetected ? '#f59e0b' : 'var(--text-dim)', fontWeight: 'bold' }}>
                        {data.voiceDetected ? "YES (SPEECH DETECTED)" : "NO"}
                    </td>
                    <td style={{ fontWeight: 'bold', color: 'var(--live-red)' }}>
                      {data.totalViolations}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
//adding admin correct 