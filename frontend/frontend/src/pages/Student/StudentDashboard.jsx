
// // // // import React, { useEffect, useState } from "react";
// // // // import io from "socket.io-client";
// // // // import Navbar from "../../components/Navbar.jsx";
// // // // import StudentWebcam from "../../components/StudentWebcam";
// // // // import "./StudentDashboard.css";

// // // // const StudentDashboard = () => {
// // // //   const [assignedTest, setAssignedTest] = useState(null);
// // // //   const [answers, setAnswers] = useState({});
// // // //   const [score, setScore] = useState(null);
// // // //   const [submitted, setSubmitted] = useState(false);
// // // //   const [socket, setSocket] = useState(null);
// // // //   const [isCameraActive, setIsCameraActive] = useState(false);

// // // //   // ID Format: student_DDMMYYYY_Random
// // // //   const [studentId] = useState(() => {
// // // //     const now = new Date();
// // // //     const day = String(now.getDate()).padStart(2, '0');
// // // //     const month = String(now.getMonth() + 1).padStart(2, '0');
// // // //     const year = now.getFullYear();
// // // //     const uniqueSuffix = Math.floor(100 + Math.random() * 900); 
// // // //     return `student_${day}${month}${year}_${uniqueSuffix}`;
// // // //   });

// // // //   useEffect(() => {
// // // //     const s = io("http://localhost:5000");
// // // //     setSocket(s);
// // // //     s.on("connect", () => {
// // // //       s.emit("student-join", { studentId });
// // // //     });
// // // //     return () => s.disconnect();
// // // //   }, [studentId]);

// // // //   useEffect(() => {
// // // //     const demoTest = {
// // // //       id: 1,
// // // //       title: "Modern Web Development Assessment",
// // // //       duration: "15 mins",
// // // //       questions: [
// // // //         { id: 1, type: "descriptive", question: "Explain the concept of React?", keywords: ["state", "component", "update", "render"] },
// // // //         { id: 2, type: "mcq", question: "What is Java?", options: ["Programming Language", "Markup Language", "JavaScript", "Database"], answer: "Programming Language" },
// // // //         { id: 3, type: "coding", question: "Write a function in JavaScript to reverse a string.", keywords: ["function", "reverse", "string"] },
// // // //         { id: 4, type: "mcq", question: "What is HTML?", options: ["Hyper Text Markup Lang","Hyper Text Markup Language","Hyper Terminal Mood Language","Hyper Tooth Makeup Language"], answer: "Hyper Text Markup Language" },
// // // //         { id:5,type:"descriptive",question:"What is Inheritance?", keywords:["childclass","parentclass","extends","properties"]}
// // // //       ]
// // // //     };
// // // //     setAssignedTest(demoTest);
// // // //   }, []);

// // // //   const handleAnswerChange = (qId, value) => {
// // // //     setAnswers((prev) => ({ ...prev, [qId]: value }));
// // // //   };

// // // //   const handleSubmit = () => {
// // // //     if (!assignedTest) return;
// // // //     let totalScore = 0;
// // // //     assignedTest.questions.forEach((q) => {
// // // //       const studentAnswer = (answers[q.id] || "").toLowerCase().trim();
// // // //       if (q.type === "mcq") {
// // // //         if (studentAnswer === q.answer.toLowerCase()) totalScore += 1;
// // // //       } else if (q.keywords) {
// // // //         const matchedKeywords = q.keywords.filter((k) => studentAnswer.includes(k.toLowerCase()));
// // // //         if (matchedKeywords.length / q.keywords.length >= 0.5) totalScore += 1;
// // // //       }
// // // //     });
// // // //     setScore(totalScore);
// // // //     setSubmitted(true);
// // // //   };
  
// // // //   return (
// // // //     <div className={`dashboard-wrapper ${submitted ? "submitted" : ""}`}>
// // // //       <Navbar />
// // // //       <main className="dashboard-content">
// // // //         <header className="dashboard-header">
// // // //           <h1>Student Dashboard</h1>
// // // //           <p className="session-id-tag">Session ID: <strong>{studentId}</strong></p>
// // // //         </header>

// // // //         <section className="student-webcam-section">
// // // //           <h2>Your Webcam</h2>
// // // //           {socket ? (
// // // //             <StudentWebcam 
// // // //               studentId={studentId} 
// // // //               socket={socket} 
// // // //               submitted={submitted}
// // // //               onStart={() => setIsCameraActive(true)} 
// // // //               onStop={() => setIsCameraActive(false)}   
// // // //             />
// // // //           ) : (
// // // //             <p>Connecting to server...</p>
// // // //           )}
// // // //         </section>

// // // //         {/* --- SECURITY LOCK  --- */}
// // // //         {!isCameraActive && !submitted ? (
// // // //           <div className="security-lock-overlay">
// // // //             <div className="lock-icon">🔒</div>
// // // //             <h3>Webcam Required</h3>
// // // //             <p>Please start your webcam to access the assessment questions.</p>
// // // //           </div>
// // // //         ) : (
// // // //           <div className="test-card">
// // // //             <div className="test-header">
// // // //               <h3>{assignedTest?.title}</h3>
// // // //               <span className="badge">{assignedTest?.questions.length} Questions</span>
// // // //             </div>

// // // //             <div className="questions-list">
// // // //               {assignedTest?.questions.map((q, index) => (
// // // //                 <div key={q.id} className="question-item">

// // // //                   {/* RESTORED METADATA FROM FIRST CODE */}
// // // //                   <div className="question-meta">
// // // //                     <span className="question-number">Question {index + 1}</span>
// // // //                     <span className="question-type">{q.type}</span>
// // // //                   </div>
// // // //                   <p className="question-text">{q.question}</p>

// // // //                   {/* MCQ  */}
// // // //                   {q.type === "mcq" && (
// // // //                     <div className="options-grid">
// // // //                       {q.options.map((opt, idx) => (
// // // //                         <label key={idx} className="option-label">
// // // //                           <input
// // // //                             type="radio"
// // // //                             name={`q${q.id}`}
// // // //                             value={opt}
// // // //                             disabled={submitted}
// // // //                             onChange={(e) => handleAnswerChange(q.id, e.target.value)}
// // // //                           />
// // // //                           <span className="option-text">{opt}</span>
// // // //                         </label>
// // // //                       ))}
// // // //                     </div>
// // // //                   )}

// // // //                   {/* DESCRIPTIVE/CODING */}
// // // //                   {(q.type === "descriptive" || q.type === "coding") && (
// // // //                     <textarea
// // // //                       className={`input-area ${q.type}`}
// // // //                       placeholder={q.type === "coding" ? "// Write your code here..." : "Type your answer..."}
// // // //                       disabled={submitted}
// // // //                       onChange={(e) => handleAnswerChange(q.id, e.target.value)}
// // // //                     />
// // // //                   )}
// // // //                 </div>
// // // //               ))}
// // // //             </div>

// // // //             {/* RESTORED SUBMIT & SCORING UI */}
// // // //             {!submitted ? (
// // // //               <button className="submit-btn" onClick={handleSubmit}>
// // // //                 Submit Assessment
// // // //               </button>
// // // //             ) : (
// // // //               <div className="result-container">
// // // //                 <div className="score-circle">
// // // //                   <span className="score-val">{score}</span>
// // // //                   <span className="score-total">/ {assignedTest.questions.length}</span>
// // // //                 </div>
// // // //                 <p>Assessment Submitted Successfully</p>
// // // //               </div>
// // // //             )}
// // // //           </div>
// // // //         )}
// // // //       </main>
// // // //     </div>
// // // //   );
// // // // };

// // // // export default StudentDashboard;
// // // import React, { useEffect, useState } from "react";
// // // import io from "socket.io-client";
// // // import Navbar from "../../components/Navbar.jsx";
// // // import StudentWebcam from "../../components/StudentWebcam";
// // // import "./StudentDashboard.css";

// // // const StudentDashboard = () => {
// // //   const [assignedTest, setAssignedTest] = useState(null);
// // //   const [answers, setAnswers] = useState({});
// // //   const [score, setScore] = useState(null);
// // //   const [submitted, setSubmitted] = useState(false);
// // //   const [socket, setSocket] = useState(null);
// // //   const [isCameraActive, setIsCameraActive] = useState(false);

// // //   // Track AI warnings
// // //   const [warningCount, setWarningCount] = useState(0);

// // //   const [studentId] = useState(() => {
// // //     const now = new Date();
// // //     const day = String(now.getDate()).padStart(2, '0');
// // //     const month = String(now.getMonth() + 1).padStart(2, '0');
// // //     const year = now.getFullYear();
// // //     const uniqueSuffix = Math.floor(100 + Math.random() * 900);
// // //     return `student_${day}${month}${year}_${uniqueSuffix}`;
// // //   });

// // //   useEffect(() => {
// // //     const s = io("http://localhost:5000");
// // //     setSocket(s);
// // //     s.on("connect", () => {
// // //       s.emit("student-join", { studentId });
// // //     });

// // //     // Listen for warnings from AI server (via Node)
// // //     s.on("ai-violation-alert", (data) => {
// // //       if (data.studentId === studentId) {
// // //         setWarningCount((prev) => {
// // //           const newCount = prev + 1;
// // //           if (newCount >= 3) {
// // //             alert("⚠️ You reached 3 warnings. Exam will auto-submit!");
// // //             handleSubmit();
// // //           } else {
// // //             alert(`⚠️ Warning ${newCount}: ${data.message}`);
// // //           }
// // //           return newCount;
// // //         });
// // //       }
// // //     });

// // //     return () => s.disconnect();
// // //   }, [studentId]);

// // //   useEffect(() => {
// // //     const demoTest = {
// // //       id: 1,
// // //       title: "Modern Web Development Assessment",
// // //       duration: "15 mins",
// // //       questions: [
// // //         { id: 1, type: "descriptive", question: "Explain the concept of React?", keywords: ["state", "component", "update", "render"] },
// // //         { id: 2, type: "mcq", question: "What is Java?", options: ["Programming Language", "Markup Language", "JavaScript", "Database"], answer: "Programming Language" },
// // //         { id: 3, type: "coding", question: "Write a function in JavaScript to reverse a string.", keywords: ["function", "reverse", "string"] },
// // //         { id: 4, type: "mcq", question: "What is HTML?", options: ["Hyper Text Markup Lang","Hyper Text Markup Language","Hyper Terminal Mood Language","Hyper Tooth Makeup Language"], answer: "Hyper Text Markup Language" },
// // //         { id:5,type:"descriptive",question:"What is Inheritance?", keywords:["childclass","parentclass","extends","properties"]}
// // //       ]
// // //     };
// // //     setAssignedTest(demoTest);
// // //   }, []);

// // //   const handleAnswerChange = (qId, value) => {
// // //     setAnswers((prev) => ({ ...prev, [qId]: value }));
// // //   };

// // //   const handleSubmit = () => {
// // //     if (!assignedTest) return;
// // //     let totalScore = 0;
// // //     assignedTest.questions.forEach((q) => {
// // //       const studentAnswer = (answers[q.id] || "").toLowerCase().trim();
// // //       if (q.type === "mcq") {
// // //         if (studentAnswer === q.answer.toLowerCase()) totalScore += 1;
// // //       } else if (q.keywords) {
// // //         const matchedKeywords = q.keywords.filter((k) => studentAnswer.includes(k.toLowerCase()));
// // //         if (matchedKeywords.length / q.keywords.length >= 0.5) totalScore += 1;
// // //       }
// // //     });
// // //     setScore(totalScore);
// // //     setSubmitted(true);
// // //   };

// // //   return (
// // //     <div className={`dashboard-wrapper ${submitted ? "submitted" : ""}`}>
// // //       <Navbar />
// // //       <main className="dashboard-content">
// // //         <header className="dashboard-header">
// // //           <h1>Student Dashboard</h1>
// // //           <p className="session-id-tag">Session ID: <strong>{studentId}</strong></p>
// // //         </header>

// // //         <section className="student-webcam-section">
// // //           <h2>Your Webcam</h2>
// // //           {socket ? (
// // //             <StudentWebcam 
// // //               studentId={studentId} 
// // //               socket={socket} 
// // //               submitted={submitted}
// // //               onStart={() => setIsCameraActive(true)} 
// // //               onStop={() => setIsCameraActive(false)}   
// // //             />
// // //           ) : (
// // //             <p>Connecting to server...</p>
// // //           )}
// // //         </section>

// // //         {!isCameraActive && !submitted ? (
// // //           <div className="security-lock-overlay">
// // //             <div className="lock-icon">🔒</div>
// // //             <h3>Webcam Required</h3>
// // //             <p>Please start your webcam to access the assessment questions.</p>
// // //           </div>
// // //         ) : (
// // //           <div className="test-card">
// // //             <div className="test-header">
// // //               <h3>{assignedTest?.title}</h3>
// // //               <span className="badge">{assignedTest?.questions.length} Questions</span>
// // //             </div>

// // //             <div className="questions-list">
// // //               {assignedTest?.questions.map((q, index) => (
// // //                 <div key={q.id} className="question-item">
// // //                   <div className="question-meta">
// // //                     <span className="question-number">Question {index + 1}</span>
// // //                     <span className="question-type">{q.type}</span>
// // //                   </div>
// // //                   <p className="question-text">{q.question}</p>

// // //                   {q.type === "mcq" && (
// // //                     <div className="options-grid">
// // //                       {q.options.map((opt, idx) => (
// // //                         <label key={idx} className="option-label">
// // //                           <input
// // //                             type="radio"
// // //                             name={`q${q.id}`}
// // //                             value={opt}
// // //                             disabled={submitted}
// // //                             onChange={(e) => handleAnswerChange(q.id, e.target.value)}
// // //                           />
// // //                           <span className="option-text">{opt}</span>
// // //                         </label>
// // //                       ))}
// // //                     </div>
// // //                   )}

// // //                   {(q.type === "descriptive" || q.type === "coding") && (
// // //                     <textarea
// // //                       className={`input-area ${q.type}`}
// // //                       placeholder={q.type === "coding" ? "// Write your code here..." : "Type your answer..."}
// // //                       disabled={submitted}
// // //                       onChange={(e) => handleAnswerChange(q.id, e.target.value)}
// // //                     />
// // //                   )}
// // //                 </div>
// // //               ))}
// // //             </div>

// // //             {!submitted ? (
// // //               <button className="submit-btn" onClick={handleSubmit}>
// // //                 Submit Assessment
// // //               </button>
// // //             ) : (
// // //               <div className="result-container">
// // //                 <div className="score-circle">
// // //                   <span className="score-val">{score}</span>
// // //                   <span className="score-total">/ {assignedTest.questions.length}</span>
// // //                 </div>
// // //                 <p>Assessment Submitted Successfully</p>
// // //               </div>
// // //             )}
// // //           </div>
// // //         )}
// // //       </main>
// // //     </div>
// // //   );
// // // };

// // // export default StudentDashboard;
// // // //correct one
// // import React, { useEffect, useState, useCallback } from "react";
// // import io from "socket.io-client";
// // import Navbar from "../../components/Navbar.jsx";
// // import StudentWebcam from "../../components/StudentWebcam";
// // import "./StudentDashboard.css";

// // const StudentDashboard = () => {
// //   const [assignedTest, setAssignedTest] = useState(null);
// //   const [answers, setAnswers] = useState({});
// //   const [score, setScore] = useState(null);
// //   const [submitted, setSubmitted] = useState(false);
// //   const [socket, setSocket] = useState(null);
// //   const [isCameraActive, setIsCameraActive] = useState(false);

// //   // Track AI warnings
// //   const [warningCount, setWarningCount] = useState(0);

// //   const [studentId] = useState(() => {
// //     const now = new Date();
// //     const day = String(now.getDate()).padStart(2, '0');
// //     const month = String(now.getMonth() + 1).padStart(2, '0');
// //     const year = now.getFullYear();
// //     const uniqueSuffix = Math.floor(100 + Math.random() * 900);
// //     return `student_${day}${month}${year}_${uniqueSuffix}`;
// //   });

// //   // ✅ Wrapped handleSubmit in useCallback so it can be called safely from useEffect
// //   const handleSubmit = useCallback(() => {
// //     if (!assignedTest || submitted) return;
// //     let totalScore = 0;
// //     assignedTest.questions.forEach((q) => {
// //       const studentAnswer = (answers[q.id] || "").toLowerCase().trim();
// //       if (q.type === "mcq") {
// //         if (studentAnswer === q.answer.toLowerCase()) totalScore += 1;
// //       } else if (q.keywords) {
// //         const matchedKeywords = q.keywords.filter((k) => studentAnswer.includes(k.toLowerCase()));
// //         if (matchedKeywords.length / q.keywords.length >= 0.5) totalScore += 1;
// //       }
// //     });
// //     setScore(totalScore);
// //     setSubmitted(true);
// //   }, [assignedTest, answers, submitted]);

// //   useEffect(() => {
// //     const s = io("http://localhost:5000");
// //     setSocket(s);
// //     s.on("connect", () => {
// //       s.emit("student-join", { studentId });
// //     });

// //     // Listen for warnings from AI server (via Node)
// //     s.on("ai-violation-alert", (data) => {
// //       if (data.studentId === studentId) {
// //         setWarningCount((prev) => {
// //           const newCount = prev + 1;
// //           if (newCount >= 3) {
// //             // Auto-submit logic handled here
// //             handleSubmit();
// //           } else {
// //             alert(`⚠️ Warning ${newCount}/3: ${data.message}`);
// //           }
// //           return newCount;
// //         });
// //       }
// //     });

// //     return () => s.disconnect();
// //   }, [studentId, handleSubmit]);

// //   useEffect(() => {
// //     const demoTest = {
// //       id: 1,
// //       title: "Modern Web Development Assessment",
// //       duration: "15 mins",
// //       questions: [
// //         { id: 1, type: "descriptive", question: "Explain the concept of React?", keywords: ["state", "component", "update", "render"] },
// //         { id: 2, type: "mcq", question: "What is Java?", options: ["Programming Language", "Markup Language", "JavaScript", "Database"], answer: "Programming Language" },
// //         { id: 3, type: "coding", question: "Write a function in JavaScript to reverse a string.", keywords: ["function", "reverse", "string"] },
// //         { id: 4, type: "mcq", question: "What is HTML?", options: ["Hyper Text Markup Lang","Hyper Text Markup Language","Hyper Terminal Mood Language","Hyper Tooth Makeup Language"], answer: "Hyper Text Markup Language" },
// //         { id:5,type:"descriptive",question:"What is Inheritance?", keywords:["childclass","parentclass","extends","properties"]}
// //       ]
// //     };
// //     setAssignedTest(demoTest);
// //   }, []);

// //   const handleAnswerChange = (qId, value) => {
// //     setAnswers((prev) => ({ ...prev, [qId]: value }));
// //   };

// //   return (
// //     <div className={`dashboard-wrapper ${submitted ? "submitted" : ""}`}>
// //       <Navbar />
// //       <main className="dashboard-content">
// //         <header className="dashboard-header">
// //           <h1>Student Dashboard</h1>
// //           <p className="session-id-tag">Session ID: <strong>{studentId}</strong></p>
// //           {/* ✅ ONLY ADDED: Visual Warning UI */}
// //           {warningCount > 0 && !submitted && (
// //             <div className="warning-banner-ui">Warnings: {warningCount} / 3</div>
// //           )}
// //         </header>

// //         <section className="student-webcam-section">
// //           <h2>Your Webcam</h2>
// //           {socket ? (
// //             <StudentWebcam 
// //               studentId={studentId} 
// //               socket={socket} 
// //               submitted={submitted}
// //               onStart={() => setIsCameraActive(true)} 
// //               onStop={() => setIsCameraActive(false)}
// //               // ✅ Pass handleSubmit so the webcam can trigger it if needed
// //               onViolationLimit={handleSubmit}   
// //             />
// //           ) : (
// //             <p>Connecting to server...</p>
// //           )}
// //         </section>

// //         {!isCameraActive && !submitted ? (
// //           <div className="security-lock-overlay">
// //             <div className="lock-icon">🔒</div>
// //             <h3>Webcam Required</h3>
// //             <p>Please start your webcam to access the assessment questions.</p>
// //           </div>
// //         ) : (
// //           <div className="test-card">
// //             <div className="test-header">
// //               <h3>{assignedTest?.title}</h3>
// //               <span className="badge">{assignedTest?.questions.length} Questions</span>
// //             </div>

// //             <div className="questions-list">
// //               {assignedTest?.questions.map((q, index) => (
// //                 <div key={q.id} className="question-item">
// //                   <div className="question-meta">
// //                     <span className="question-number">Question {index + 1}</span>
// //                     <span className="question-type">{q.type}</span>
// //                   </div>
// //                   <p className="question-text">{q.question}</p>

// //                   {q.type === "mcq" && (
// //                     <div className="options-grid">
// //                       {q.options.map((opt, idx) => (
// //                         <label key={idx} className="option-label">
// //                           <input
// //                             type="radio"
// //                             name={`q${q.id}`}
// //                             value={opt}
// //                             disabled={submitted}
// //                             onChange={(e) => handleAnswerChange(q.id, e.target.value)}
// //                           />
// //                           <span className="option-text">{opt}</span>
// //                         </label>
// //                       ))}
// //                     </div>
// //                   )}

// //                   {(q.type === "descriptive" || q.type === "coding") && (
// //                     <textarea
// //                       className={`input-area ${q.type}`}
// //                       placeholder={q.type === "coding" ? "// Write your code here..." : "Type your answer..."}
// //                       disabled={submitted}
// //                       onChange={(e) => handleAnswerChange(q.id, e.target.value)}
// //                     />
// //                   )}
// //                 </div>
// //               ))}
// //             </div>

// //             {!submitted ? (
// //               <button className="submit-btn" onClick={handleSubmit}>
// //                 Submit Assessment
// //               </button>
// //             ) : (
// //               <div className="result-container">
// //                 <div className="score-circle">
// //                   <span className="score-val">{score}</span>
// //                   <span className="score-total">/ {assignedTest.questions.length}</span>
// //                 </div>
// //                 <p>Assessment Submitted Successfully</p>
// //               </div>
// //             )}
// //           </div>
// //         )}
// //       </main>
// //     </div>
// //   );
// // };

// // export default StudentDashboard;

// import React, { useEffect, useState, useCallback } from "react";
// import io from "socket.io-client";
// import Navbar from "../../components/Navbar.jsx";
// import StudentWebcam from "../../components/StudentWebcam";
// import "./StudentDashboard.css";
// import VoiceDetector from "../../components/VoiceDetector";
// const StudentDashboard = () => {
//   const [assignedTest, setAssignedTest] = useState(null);
//   const [answers, setAnswers] = useState({});
//   const [score, setScore] = useState(null);
//   const [submitted, setSubmitted] = useState(false);
//   const [socket, setSocket] = useState(null);
//   const [isCameraActive, setIsCameraActive] = useState(false);

//   // Track AI warnings
//   const [warningCount, setWarningCount] = useState(0);

//   const [studentId] = useState(() => {
//     const now = new Date();
//     const day = String(now.getDate()).padStart(2, '0');
//     const month = String(now.getMonth() + 1).padStart(2, '0');
//     const year = now.getFullYear();
//     const uniqueSuffix = Math.floor(100 + Math.random() * 900);
//     return `student_${day}${month}${year}_${uniqueSuffix}`;
//   });

//   const handleSubmit = useCallback(() => {
//     if (!assignedTest || submitted) return;
//     let totalScore = 0;
//     assignedTest.questions.forEach((q) => {
//       const studentAnswer = (answers[q.id] || "").toLowerCase().trim();
//       if (q.type === "mcq") {
//         if (studentAnswer === q.answer.toLowerCase()) totalScore += 1;
//       } else if (q.keywords) {
//         const matchedKeywords = q.keywords.filter((k) => studentAnswer.includes(k.toLowerCase()));
//         if (matchedKeywords.length / q.keywords.length >= 0.5) totalScore += 1;
//       }
//     });
//     setScore(totalScore);
//     setSubmitted(true);
//   }, [assignedTest, answers, submitted]);

//   useEffect(() => {
//     const s = io("http://localhost:5000");
//     setSocket(s);
//     s.on("connect", () => {
//       s.emit("student-join", { studentId });
//     });

//     s.on("ai-violation-alert", (data) => {
//       if (data.studentId === studentId) {
//         setWarningCount((prev) => {
//           const newCount = prev + 1;
//           if (newCount >= 3) {
//             handleSubmit(); // Auto-submit when limit is hit
//           }
//           return newCount;
//         });
//       }
//     });

//     return () => s.disconnect();
//   }, [studentId, handleSubmit]);

//   useEffect(() => {
//     const demoTest = {
//       id: 1,
//       title: "Modern Web Development Assessment",
//       duration: "15 mins",
//       questions: [
//         { id: 1, type: "descriptive", question: "Explain the concept of React?", keywords: ["state", "component", "update", "render"] },
//         { id: 2, type: "mcq", question: "What is Java?", options: ["Programming Language", "Markup Language", "JavaScript", "Database"], answer: "Programming Language" },
//         { id: 3, type: "coding", question: "Write a function in JavaScript to reverse a string.", keywords: ["function", "reverse", "string"] },
//         { id: 4, type: "mcq", question: "What is HTML?", options: ["Hyper Text Markup Lang","Hyper Text Markup Language","Hyper Terminal Mood Language","Hyper Tooth Makeup Language"], answer: "Hyper Text Markup Language" },
//         { id:5,type:"descriptive",question:"What is Inheritance?", keywords:["childclass","parentclass","extends","properties"]}
//       ]
//     };
//     setAssignedTest(demoTest);
//   }, []);

//   const handleAnswerChange = (qId, value) => {
//     setAnswers((prev) => ({ ...prev, [qId]: value }));
//   };

//   return (
//     <div className={`dashboard-wrapper ${submitted ? "submitted" : ""}`}>
//       <Navbar />
//       <main className="dashboard-content">
//         <header className="dashboard-header">
//           <h1>Student Dashboard</h1>
//           <p className="session-id-tag">Session ID: <strong>{studentId}</strong></p>
//         </header>

//         <section className="student-webcam-section">
//           <h2>Your Webcam</h2>
//           {socket ? (
//             <StudentWebcam 
//               studentId={studentId} 
//               socket={socket} 
//               submitted={submitted}
//               onStart={() => setIsCameraActive(true)} 
//               onStop={() => setIsCameraActive(false)}   
//             />
//           ) : (
//             <p>Connecting to server...</p>
//           )}
//         </section>

//         {/* --- UI LOGIC STARTS HERE --- */}
//         {warningCount >= 3 ? (
//           /* ✅ TERMINATION VIEW: Shown when 3 violations are hit */
//           <div className="test-card termination-notice">
//              <div className="termination-header">
//                 <h2>🚫 ASSESSMENT TERMINATED</h2>
//                 <div className="warning-badge-final">Violations: 3 / 3</div>
//              </div>
//              <div className="termination-body">
//                 <p>You have violated the assessment rules 3 times. Your exam has been automatically terminated and submitted.</p>
//                 <div className="final-score-display">
//                     <span>Your Final Score:</span>
//                     <strong>{score} / {assignedTest?.questions.length}</strong>
//                 </div>
//              </div>
//           </div>
//         ) : !isCameraActive && !submitted ? (
//           /* WEBCAM LOCK VIEW */
//           <div className="security-lock-overlay">
//             <div className="lock-icon">🔒</div>
//             <h3>Webcam Required</h3>
//             <p>Please start your webcam to access the assessment questions.</p>
//           </div>
//         ) : (
//           /* NORMAL TEST VIEW */
//           <div className="test-card">
//             <div className="test-header">
//               <h3>{assignedTest?.title}</h3>
//               <span className="badge">{assignedTest?.questions.length} Questions</span>
//               {/* Show warning progress */}
//               {warningCount > 0 && <span className="warning-pill">Warnings: {warningCount}/3</span>}
//             </div>

//             <div className="questions-list">
//               {assignedTest?.questions.map((q, index) => (
//                 <div key={q.id} className="question-item">
//                   <div className="question-meta">
//                     <span className="question-number">Question {index + 1}</span>
//                     <span className="question-type">{q.type}</span>
//                   </div>
//                   <p className="question-text">{q.question}</p>

//                   {q.type === "mcq" && (
//                     <div className="options-grid">
//                       {q.options.map((opt, idx) => (
//                         <label key={idx} className="option-label">
//                           <input
//                             type="radio"
//                             name={`q${q.id}`}
//                             value={opt}
//                             disabled={submitted}
//                             onChange={(e) => handleAnswerChange(q.id, e.target.value)}
//                           />
//                           <span className="option-text">{opt}</span>
//                         </label>
//                       ))}
//                     </div>
//                   )}

//                   {(q.type === "descriptive" || q.type === "coding") && (
//                     <textarea
//                       className={`input-area ${q.type}`}
//                       placeholder={q.type === "coding" ? "// Write your code here..." : "Type your answer..."}
//                       disabled={submitted}
//                       onChange={(e) => handleAnswerChange(q.id, e.target.value)}
//                     />
//                   )}
//                 </div>
//               ))}
//             </div>

//             {!submitted ? (
//               <button className="submit-btn" onClick={handleSubmit}>
//                 Submit Assessment
//               </button>
//             ) : (
//               <div className="result-container">
//                 <div className="score-circle">
//                   <span className="score-val">{score}</span>
//                   <span className="score-total">/ {assignedTest.questions.length}</span>
//                 </div>
//                 <p>Assessment Submitted Successfully</p>
//               </div>
//             )}
//           </div>
//         )}
//       </main>
//     </div>
//   );
// };

// export default StudentDashboard;
// //correct one yesterday
import React, { useEffect, useState, useCallback } from "react";
import io from "socket.io-client";
import Navbar from "../../components/Navbar.jsx";
import StudentWebcam from "../../components/StudentWebcam";
import "./StudentDashboard.css";
import VoiceDetector from "../../components/VoiceDetector";

const StudentDashboard = () => {
  const [assignedTest, setAssignedTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [socket, setSocket] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const [warningCount, setWarningCount] = useState(0);

  const [studentId] = useState(() => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const uniqueSuffix = Math.floor(100 + Math.random() * 900);
    return `student_${day}${month}${year}_${uniqueSuffix}`;
  });

  const handleSubmit = useCallback(() => {
    if (!assignedTest || submitted) return;
    let totalScore = 0;
    assignedTest.questions.forEach((q) => {
      const studentAnswer = (answers[q.id] || "").toLowerCase().trim();
      if (q.type === "mcq") {
        if (studentAnswer === q.answer.toLowerCase()) totalScore += 1;
      } else if (q.keywords) {
        const matchedKeywords = q.keywords.filter((k) =>
          studentAnswer.includes(k.toLowerCase())
        );
        if (matchedKeywords.length / q.keywords.length >= 0.5)
          totalScore += 1;
      }
    });
    setScore(totalScore);
    setSubmitted(true);
  }, [assignedTest, answers, submitted]);

  useEffect(() => {
    const s = io("http://localhost:5000");
    setSocket(s);

    s.on("connect", () => {
      s.emit("student-join", { studentId });
    });

    s.on("ai-violation-alert", (data) => {
      if (data.studentId === studentId) {
        setWarningCount((prev) => {
          const newCount = prev + 1;
          if (newCount >= 3) {
            handleSubmit();
          }
          return newCount;
        });
      }
    });

    return () => s.disconnect();
  }, [studentId, handleSubmit]);

  useEffect(() => {
    const demoTest = {
      id: 1,
      title: "Modern Web Development Assessment",
      duration: "15 mins",
      questions: [
        { id: 1, type: "descriptive", question: "Explain the concept of React?", keywords: ["state", "component", "update", "render"] },
        { id: 2, type: "mcq", question: "What is Java?", options: ["Programming Language", "Markup Language", "JavaScript", "Database"], answer: "Programming Language" },
        { id: 3, type: "coding", question: "Write a function in JavaScript to reverse a string.", keywords: ["function", "reverse", "string"] },
        { id: 4, type: "mcq", question: "What is HTML?", options: ["Hyper Text Markup Lang","Hyper Text Markup Language","Hyper Terminal Mood Language","Hyper Tooth Makeup Language"], answer: "Hyper Text Markup Language" },
        { id:5,type:"descriptive",question:"What is Inheritance?", keywords:["childclass","parentclass","extends","properties"]}
      ]
    };
    setAssignedTest(demoTest);
  }, []);

  const handleAnswerChange = (qId, value) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  return (
    <div className={`dashboard-wrapper ${submitted ? "submitted" : ""}`}>
      <Navbar />
      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Student Dashboard</h1>
          <p className="session-id-tag">
            Session ID: <strong>{studentId}</strong>
          </p>
        </header>

        <section className="student-webcam-section">
          <h2>Your Webcam</h2>
          {socket ? (
            <>
              <StudentWebcam 
                studentId={studentId} 
                socket={socket} 
                submitted={submitted}
                onStart={() => setIsCameraActive(true)} 
                onStop={() => setIsCameraActive(false)}   
              />

              {/* ✅ ADDED ONLY THIS BLOCK FOR VOICE DETECTION */}
              {socket && assignedTest && !submitted && (
                <VoiceDetector
                  studentId={studentId}
                  testId={assignedTest.id}
                  socket={socket}
                   active={isCameraActive}
                />
              )}
            </>
          ) : (
            <p>Connecting to server...</p>
          )}
        </section>

        {warningCount >= 3 ? (
          <div className="test-card termination-notice">
            <div className="termination-header">
              <h2>🚫 ASSESSMENT TERMINATED</h2>
              <div className="warning-badge-final">Violations: 3 / 3</div>
            </div>
            <div className="termination-body">
              <p>
                You have violated the assessment rules 3 times. Your exam has been automatically terminated and submitted.
              </p>
              <div className="final-score-display">
                <span>Your Final Score:</span>
                <strong>{score} / {assignedTest?.questions.length}</strong>
              </div>
            </div>
          </div>
        ) : !isCameraActive && !submitted ? (
          <div className="security-lock-overlay">
            <div className="lock-icon">🔒</div>
            <h3>Webcam Required</h3>
            <p>Please start your webcam to access the assessment questions.</p>
          </div>
        ) : (
          <div className="test-card">
            <div className="test-header">
              <h3>{assignedTest?.title}</h3>
              <span className="badge">
                {assignedTest?.questions.length} Questions
              </span>
              {warningCount > 0 && (
                <span className="warning-pill">
                  Warnings: {warningCount}/3
                </span>
              )}
            </div>

            <div className="questions-list">
              {assignedTest?.questions.map((q, index) => (
                <div key={q.id} className="question-item">
                  <div className="question-meta">
                    <span className="question-number">
                      Question {index + 1}
                    </span>
                    <span className="question-type">{q.type}</span>
                  </div>
                  <p className="question-text">{q.question}</p>

                  {q.type === "mcq" && (
                    <div className="options-grid">
                      {q.options.map((opt, idx) => (
                        <label key={idx} className="option-label">
                          <input
                            type="radio"
                            name={`q${q.id}`}
                            value={opt}
                            disabled={submitted}
                            onChange={(e) =>
                              handleAnswerChange(q.id, e.target.value)
                            }
                          />
                          <span className="option-text">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {(q.type === "descriptive" || q.type === "coding") && (
                    <textarea
                      className={`input-area ${q.type}`}
                      placeholder={
                        q.type === "coding"
                          ? "// Write your code here..."
                          : "Type your answer..."
                      }
                      disabled={submitted}
                      onChange={(e) =>
                        handleAnswerChange(q.id, e.target.value)
                      }
                    />
                  )}
                </div>
              ))}
            </div>

            {!submitted ? (
              <button className="submit-btn" onClick={handleSubmit}>
                Submit Assessment
              </button>
            ) : (
              <div className="result-container">
                <div className="score-circle">
                  <span className="score-val">{score}</span>
                  <span className="score-total">
                    / {assignedTest.questions.length}
                  </span>
                </div>
                <p>Assessment Submitted Successfully</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentDashboard;
//correct voice detector
//adding admin
