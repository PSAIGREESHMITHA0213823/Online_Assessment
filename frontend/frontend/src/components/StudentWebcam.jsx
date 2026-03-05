
// // // // // // // // // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // // // // // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // // // // // // // // //   const videoRef = useRef(null);
// // // // // // // // // // // //   const pc = useRef(null);
// // // // // // // // // // // //   const streamRef = useRef(null);
// // // // // // // // // // // //   const [started, setStarted] = useState(false);

// // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // //     if (!studentId) return;
// // // // // // // // // // // //     socket.emit("student-join", { studentId });
// // // // // // // // // // // //     return () => {
// // // // // // // // // // // //       socket.emit("student-left", { studentId });
// // // // // // // // // // // //     };
// // // // // // // // // // // //   }, [studentId, socket]);

// // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // //     if (submitted && started) {
// // // // // // // // // // // //       stopStream();
// // // // // // // // // // // //     }
// // // // // // // // // // // //   }, [submitted]);

// // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // //     const handleAnswer = async ({ answer }) => {
// // // // // // // // // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // // // // // // // // //         try {
// // // // // // // // // // // //           await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // // // // // // // // //         } catch (err) {
// // // // // // // // // // // //           console.error("Failed to set remote description:", err);
// // // // // // // // // // // //         }
// // // // // // // // // // // //       }
// // // // // // // // // // // //     };

// // // // // // // // // // // //     const handleIce = async ({ candidate }) => {
// // // // // // // // // // // //       try {
// // // // // // // // // // // //         if (pc.current && pc.current.remoteDescription) {
// // // // // // // // // // // //           await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // // //         }
// // // // // // // // // // // //       } catch (err) {
// // // // // // // // // // // //         console.error("Failed to add ICE candidate:", err);
// // // // // // // // // // // //       }
// // // // // // // // // // // //     };

// // // // // // // // // // // //     socket.on("admin-answer", handleAnswer);
// // // // // // // // // // // //     socket.on("admin-ice", handleIce);

// // // // // // // // // // // //     return () => {
// // // // // // // // // // // //       socket.off("admin-answer", handleAnswer);
// // // // // // // // // // // //       socket.off("admin-ice", handleIce);
// // // // // // // // // // // //     };
// // // // // // // // // // // //   }, [socket]);

// // // // // // // // // // // //   // AI Detection Interval - 3 seconds
// // // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // // //     if (!started) return;
// // // // // // // // // // // //     const interval = setInterval(() => {
// // // // // // // // // // // //       captureFrame();
// // // // // // // // // // // //     }, 3000);
// // // // // // // // // // // //     return () => clearInterval(interval);
// // // // // // // // // // // //   }, [started]);

// // // // // // // // // // // //   const startStream = async () => {
// // // // // // // // // // // //     try {
// // // // // // // // // // // //       const stream = await navigator.mediaDevices.getUserMedia({
// // // // // // // // // // // //         video: true,
// // // // // // // // // // // //         audio: true
// // // // // // // // // // // //       });
// // // // // // // // // // // //       streamRef.current = stream;
// // // // // // // // // // // //       if (videoRef.current) {
// // // // // // // // // // // //         videoRef.current.srcObject = stream;
// // // // // // // // // // // //       }

// // // // // // // // // // // //       pc.current = new RTCPeerConnection({
// // // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // // // //       });

// // // // // // // // // // // //       stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));

// // // // // // // // // // // //       pc.current.onicecandidate = (event) => {
// // // // // // // // // // // //         if (event.candidate) {
// // // // // // // // // // // //           socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // // //         }
// // // // // // // // // // // //       };

// // // // // // // // // // // //       const offer = await pc.current.createOffer();
// // // // // // // // // // // //       await pc.current.setLocalDescription(offer);
// // // // // // // // // // // //       socket.emit("student-offer", { studentId, offer });

// // // // // // // // // // // //       setStarted(true);
// // // // // // // // // // // //       if (onStart) onStart();
// // // // // // // // // // // //     } catch (err) {
// // // // // // // // // // // //       console.error("Error accessing media devices:", err);
// // // // // // // // // // // //     }
// // // // // // // // // // // //   };

// // // // // // // // // // // //   const stopStream = () => {
// // // // // // // // // // // //     if (streamRef.current) {
// // // // // // // // // // // //       streamRef.current.getTracks().forEach((track) => track.stop());
// // // // // // // // // // // //       streamRef.current = null;
// // // // // // // // // // // //     }
// // // // // // // // // // // //     if (pc.current) {
// // // // // // // // // // // //       pc.current.close();
// // // // // // // // // // // //       pc.current = null;
// // // // // // // // // // // //     }
// // // // // // // // // // // //     socket.emit("student-left", { studentId });
// // // // // // // // // // // //     if (videoRef.current) {
// // // // // // // // // // // //       videoRef.current.srcObject = null;
// // // // // // // // // // // //     }
// // // // // // // // // // // //     setStarted(false);
// // // // // // // // // // // //     if (onStop) onStop();
// // // // // // // // // // // //   };

// // // // // // // // // // // //   // ✅ IMPROVED: Capture Frame for AI Detection
// // // // // // // // // // // //   const captureFrame = async () => {
// // // // // // // // // // // //     // Check if video is actually playing before capturing
// // // // // // // // // // // //     if (!videoRef.current || videoRef.current.readyState !== 4) return;

// // // // // // // // // // // //     const canvas = document.createElement("canvas");
// // // // // // // // // // // //     canvas.width = videoRef.current.videoWidth;
// // // // // // // // // // // //     canvas.height = videoRef.current.videoHeight;

// // // // // // // // // // // //     const ctx = canvas.getContext("2d");
// // // // // // // // // // // //     ctx.drawImage(videoRef.current, 0, 0);

// // // // // // // // // // // //     // Compress to JPEG 0.7 for faster network transfer
// // // // // // // // // // // //     const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // // // // // // // // //     try {
// // // // // // // // // // // //       await fetch("http://localhost:5001/api/ai/detect", {
// // // // // // // // // // // //         method: "POST",
// // // // // // // // // // // //         headers: { "Content-Type": "application/json" },
// // // // // // // // // // // //         body: JSON.stringify({ imageBase64, studentId })
// // // // // // // // // // // //       });
// // // // // // // // // // // //     } catch (err) {
// // // // // // // // // // // //       console.log("AI Server not responding...");
// // // // // // // // // // // //     }
// // // // // // // // // // // //   };

// // // // // // // // // // // //   return (
// // // // // // // // // // // //     <div className="webcam-container">
// // // // // // // // // // // //       <video
// // // // // // // // // // // //         ref={videoRef}
// // // // // // // // // // // //         autoPlay
// // // // // // // // // // // //         playsInline
// // // // // // // // // // // //         muted
// // // // // // // // // // // //         className="video-stream"
// // // // // // // // // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // // // // // // // // //       />
// // // // // // // // // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // // // // // // // // //         {!started ? (
// // // // // // // // // // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // // // // // // // // // //         ) : (
// // // // // // // // // // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // // // // // // // // // //         )}
// // // // // // // // // // // //       </div>
// // // // // // // // // // // //     </div>
// // // // // // // // // // // //   );
// // // // // // // // // // // // };

// // // // // // // // // // // // export default StudentWebcam;
// // // // // // // // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // // // // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // // // // // // // //   const videoRef = useRef(null);
// // // // // // // // // // //   const pc = useRef(null);
// // // // // // // // // // //   const streamRef = useRef(null);
// // // // // // // // // // //   const [started, setStarted] = useState(false);

// // // // // // // // // // //   // Join student room for WebRTC
// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     if (!studentId) return;
// // // // // // // // // // //     socket.emit("student-join", { studentId });
// // // // // // // // // // //     return () => {
// // // // // // // // // // //       socket.emit("student-left", { studentId });
// // // // // // // // // // //     };
// // // // // // // // // // //   }, [studentId, socket]);

// // // // // // // // // // //   // Stop stream if submitted
// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     if (submitted && started) stopStream();
// // // // // // // // // // //   }, [submitted]);

// // // // // // // // // // //   // Handle WebRTC answer & ICE
// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     const handleAnswer = async ({ answer }) => {
// // // // // // // // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // // // // // // // //         try {
// // // // // // // // // // //           await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // // // // // // // //         } catch (err) {
// // // // // // // // // // //           console.error("Failed to set remote description:", err);
// // // // // // // // // // //         }
// // // // // // // // // // //       }
// // // // // // // // // // //     };

// // // // // // // // // // //     const handleIce = async ({ candidate }) => {
// // // // // // // // // // //       try {
// // // // // // // // // // //         if (pc.current && pc.current.remoteDescription) {
// // // // // // // // // // //           await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // // //         }
// // // // // // // // // // //       } catch (err) {
// // // // // // // // // // //         console.error("Failed to add ICE candidate:", err);
// // // // // // // // // // //       }
// // // // // // // // // // //     };

// // // // // // // // // // //     socket.on("admin-answer", handleAnswer);
// // // // // // // // // // //     socket.on("admin-ice", handleIce);

// // // // // // // // // // //     return () => {
// // // // // // // // // // //       socket.off("admin-answer", handleAnswer);
// // // // // // // // // // //       socket.off("admin-ice", handleIce);
// // // // // // // // // // //     };
// // // // // // // // // // //   }, [socket]);

// // // // // // // // // // //   // Capture AI frames every 3 seconds
// // // // // // // // // // //   useEffect(() => {
// // // // // // // // // // //     if (!started) return;
// // // // // // // // // // //     const interval = setInterval(() => {
// // // // // // // // // // //       captureFrame();
// // // // // // // // // // //     }, 3000);
// // // // // // // // // // //     return () => clearInterval(interval);
// // // // // // // // // // //   }, [started]);

// // // // // // // // // // //   const startStream = async () => {
// // // // // // // // // // //     try {
// // // // // // // // // // //       const stream = await navigator.mediaDevices.getUserMedia({
// // // // // // // // // // //         video: { width: 640, height: 480 },
// // // // // // // // // // //         audio: true
// // // // // // // // // // //       });
// // // // // // // // // // //       streamRef.current = stream;
// // // // // // // // // // //       if (videoRef.current) videoRef.current.srcObject = stream;

// // // // // // // // // // //       pc.current = new RTCPeerConnection({
// // // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // // //       });

// // // // // // // // // // //       stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));

// // // // // // // // // // //       pc.current.onicecandidate = (event) => {
// // // // // // // // // // //         if (event.candidate) socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // // // // // // // //       };

// // // // // // // // // // //       const offer = await pc.current.createOffer();
// // // // // // // // // // //       await pc.current.setLocalDescription(offer);
// // // // // // // // // // //       socket.emit("student-offer", { studentId, offer });

// // // // // // // // // // //       setStarted(true);
// // // // // // // // // // //       if (onStart) onStart();
// // // // // // // // // // //     } catch (err) {
// // // // // // // // // // //       console.error("Error accessing media devices:", err);
// // // // // // // // // // //     }
// // // // // // // // // // //   };

// // // // // // // // // // //   const stopStream = () => {
// // // // // // // // // // //     if (streamRef.current) {
// // // // // // // // // // //       streamRef.current.getTracks().forEach(track => track.stop());
// // // // // // // // // // //       streamRef.current = null;
// // // // // // // // // // //     }

// // // // // // // // // // //     if (pc.current) {
// // // // // // // // // // //       pc.current.close();
// // // // // // // // // // //       pc.current = null;
// // // // // // // // // // //     }

// // // // // // // // // // //     socket.emit("student-left", { studentId });

// // // // // // // // // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // // // // // // // // //     setStarted(false);
// // // // // // // // // // //     if (onStop) onStop();
// // // // // // // // // // //   };

// // // // // // // // // // //   // Capture frame & send to AI detection server
// // // // // // // // // // //   const captureFrame = async () => {
// // // // // // // // // // //     if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // // // // // // // // //     const canvas = document.createElement("canvas");
// // // // // // // // // // //     // Reduce resolution for faster AI detection
// // // // // // // // // // //     const width = 320;
// // // // // // // // // // //     const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // // // // // // // // //     canvas.width = width;
// // // // // // // // // // //     canvas.height = height;

// // // // // // // // // // //     const ctx = canvas.getContext("2d");
// // // // // // // // // // //     ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // // // // // // // // //     const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // // // // // // // //     try {
// // // // // // // // // // //       const res = await fetch("http://localhost:5001/detect", {
// // // // // // // // // // //         method: "POST",
// // // // // // // // // // //         headers: { "Content-Type": "application/json" },
// // // // // // // // // // //         body: JSON.stringify({ imageBase64, studentId })
// // // // // // // // // // //       });

// // // // // // // // // // //       if (!res.ok) throw new Error(`AI server error: ${res.status}`);

// // // // // // // // // // //       const data = await res.json();

// // // // // // // // // // //       // Optional: log detected warning
// // // // // // // // // // //       if (data.warning) console.log(`🚨 AI Warning: ${data.warning} for ${studentId}`);
// // // // // // // // // // //     } catch (err) {
// // // // // // // // // // //       console.error("AI Server not responding:", err.message);
// // // // // // // // // // //     }
// // // // // // // // // // //   };

// // // // // // // // // // //   return (
// // // // // // // // // // //     <div className="webcam-container">
// // // // // // // // // // //       <video
// // // // // // // // // // //         ref={videoRef}
// // // // // // // // // // //         autoPlay
// // // // // // // // // // //         playsInline
// // // // // // // // // // //         muted
// // // // // // // // // // //         className="video-stream"
// // // // // // // // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // // // // // // // //       />
// // // // // // // // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // // // // // // // //         {!started ? (
// // // // // // // // // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // // // // // // // // //         ) : (
// // // // // // // // // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // // // // // // // // //         )}
// // // // // // // // // // //       </div>
// // // // // // // // // // //     </div>
// // // // // // // // // // //   );
// // // // // // // // // // // };

// // // // // // // // // // // export default StudentWebcam;
// // // // // // // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // // // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // // // // // // //   const videoRef = useRef(null);
// // // // // // // // // //   const pc = useRef(null);
// // // // // // // // // //   const streamRef = useRef(null);
// // // // // // // // // //   const [started, setStarted] = useState(false);

// // // // // // // // // //   // Join student room for WebRTC
// // // // // // // // // //   useEffect(() => {
// // // // // // // // // //     if (!studentId) return;
// // // // // // // // // //     socket.emit("student-join", { studentId });
// // // // // // // // // //     return () => {
// // // // // // // // // //       socket.emit("student-left", { studentId });
// // // // // // // // // //     };
// // // // // // // // // //   }, [studentId, socket]);

// // // // // // // // // //   // Stop stream if submitted
// // // // // // // // // //   useEffect(() => {
// // // // // // // // // //     if (submitted && started) stopStream();
// // // // // // // // // //   }, [submitted]);

// // // // // // // // // //   // Handle WebRTC answer & ICE
// // // // // // // // // //   useEffect(() => {
// // // // // // // // // //     const handleAnswer = async ({ answer }) => {
// // // // // // // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // // // // // // //         try {
// // // // // // // // // //           await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // // // // // // //         } catch (err) {
// // // // // // // // // //           console.error("Failed to set remote description:", err);
// // // // // // // // // //         }
// // // // // // // // // //       }
// // // // // // // // // //     };

// // // // // // // // // //     const handleIce = async ({ candidate }) => {
// // // // // // // // // //       try {
// // // // // // // // // //         if (pc.current && pc.current.remoteDescription) {
// // // // // // // // // //           await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // // //         }
// // // // // // // // // //       } catch (err) {
// // // // // // // // // //         console.error("Failed to add ICE candidate:", err);
// // // // // // // // // //       }
// // // // // // // // // //     };

// // // // // // // // // //     socket.on("admin-answer", handleAnswer);
// // // // // // // // // //     socket.on("admin-ice", handleIce);

// // // // // // // // // //     return () => {
// // // // // // // // // //       socket.off("admin-answer", handleAnswer);
// // // // // // // // // //       socket.off("admin-ice", handleIce);
// // // // // // // // // //     };
// // // // // // // // // //   }, [socket]);

// // // // // // // // // //   // Capture AI frames every 3 seconds
// // // // // // // // // //   useEffect(() => {
// // // // // // // // // //     if (!started) return;
// // // // // // // // // //     const interval = setInterval(() => {
// // // // // // // // // //       captureFrame();
// // // // // // // // // //     }, 3000);
// // // // // // // // // //     return () => clearInterval(interval);
// // // // // // // // // //   }, [started]);

// // // // // // // // // //   const startStream = async () => {
// // // // // // // // // //     try {
// // // // // // // // // //       const stream = await navigator.mediaDevices.getUserMedia({
// // // // // // // // // //         video: { width: 640, height: 480 },
// // // // // // // // // //         audio: true
// // // // // // // // // //       });
// // // // // // // // // //       streamRef.current = stream;
// // // // // // // // // //       if (videoRef.current) videoRef.current.srcObject = stream;

// // // // // // // // // //       pc.current = new RTCPeerConnection({
// // // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // // //       });

// // // // // // // // // //       stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));

// // // // // // // // // //       pc.current.onicecandidate = (event) => {
// // // // // // // // // //         if (event.candidate) socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // // // // // // //       };

// // // // // // // // // //       const offer = await pc.current.createOffer();
// // // // // // // // // //       await pc.current.setLocalDescription(offer);
// // // // // // // // // //       socket.emit("student-offer", { studentId, offer });

// // // // // // // // // //       setStarted(true);
// // // // // // // // // //       if (onStart) onStart();
// // // // // // // // // //     } catch (err) {
// // // // // // // // // //       console.error("Error accessing media devices:", err);
// // // // // // // // // //     }
// // // // // // // // // //   };

// // // // // // // // // //   const stopStream = () => {
// // // // // // // // // //     if (streamRef.current) {
// // // // // // // // // //       streamRef.current.getTracks().forEach(track => track.stop());
// // // // // // // // // //       streamRef.current = null;
// // // // // // // // // //     }

// // // // // // // // // //     if (pc.current) {
// // // // // // // // // //       pc.current.close();
// // // // // // // // // //       pc.current = null;
// // // // // // // // // //     }

// // // // // // // // // //     socket.emit("student-left", { studentId });

// // // // // // // // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // // // // // // // //     setStarted(false);
// // // // // // // // // //     if (onStop) onStop();
// // // // // // // // // //   };

// // // // // // // // // //   // Capture frame & send to AI detection server
// // // // // // // // // //   const captureFrame = async () => {
// // // // // // // // // //     if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // // // // // // // //     const canvas = document.createElement("canvas");
// // // // // // // // // //     const width = 320;
// // // // // // // // // //     const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // // // // // // // //     canvas.width = width;
// // // // // // // // // //     canvas.height = height;

// // // // // // // // // //     const ctx = canvas.getContext("2d");
// // // // // // // // // //     ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // // // // // // // //     const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // // // // // // //     try {
// // // // // // // // // //       const res = await fetch("http://localhost:5001/detect", {
// // // // // // // // // //         method: "POST",
// // // // // // // // // //         headers: { "Content-Type": "application/json" },
// // // // // // // // // //         body: JSON.stringify({ image: imageBase64 })
// // // // // // // // // //       });

// // // // // // // // // //       if (!res.ok) throw new Error(`AI server error: ${res.status}`);
// // // // // // // // // //       const data = await res.json();

// // // // // // // // // //       if (data.warning && socket) {
// // // // // // // // // //         // Emit violation to admin via socket
// // // // // // // // // //         socket.emit("ai-violation-alert", {
// // // // // // // // // //           studentId,
// // // // // // // // // //           message: data.warning
// // // // // // // // // //         });
// // // // // // // // // //       }
// // // // // // // // // //     } catch (err) {
// // // // // // // // // //       console.error("AI Server not responding:", err.message);
// // // // // // // // // //     }
// // // // // // // // // //   };

// // // // // // // // // //   return (
// // // // // // // // // //     <div className="webcam-container">
// // // // // // // // // //       <video
// // // // // // // // // //         ref={videoRef}
// // // // // // // // // //         autoPlay
// // // // // // // // // //         playsInline
// // // // // // // // // //         muted
// // // // // // // // // //         className="video-stream"
// // // // // // // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // // // // // // //       />
// // // // // // // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // // // // // // //         {!started ? (
// // // // // // // // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // // // // // // // //         ) : (
// // // // // // // // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // // // // // // // //         )}
// // // // // // // // // //       </div>
// // // // // // // // // //     </div>
// // // // // // // // // //   );
// // // // // // // // // // };

// // // // // // // // // // export default StudentWebcam;
// // // // // // // // // // //correct one
// // // // // // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // // // // // //   const videoRef = useRef(null);
// // // // // // // // //   const pc = useRef(null);
// // // // // // // // //   const streamRef = useRef(null);
// // // // // // // // //   const [started, setStarted] = useState(false);
  
// // // // // // // // //   // ✅ ONLY ADDED: Violation state
// // // // // // // // //   const [violationCount, setViolationCount] = useState(0);

// // // // // // // // //   // Join student room for WebRTC
// // // // // // // // //   useEffect(() => {
// // // // // // // // //     if (!studentId) return;
// // // // // // // // //     socket.emit("student-join", { studentId });
// // // // // // // // //     return () => {
// // // // // // // // //       socket.emit("student-left", { studentId });
// // // // // // // // //     };
// // // // // // // // //   }, [studentId, socket]);

// // // // // // // // //   // Stop stream if submitted
// // // // // // // // //   useEffect(() => {
// // // // // // // // //     if (submitted && started) stopStream();
// // // // // // // // //   }, [submitted]);

// // // // // // // // //   // ✅ ONLY ADDED: Auto-close logic when count reaches 3
// // // // // // // // //   useEffect(() => {
// // // // // // // // //     if (violationCount >= 3 && started) {
// // // // // // // // //       alert("Exam terminated due to 3 AI violations.");
// // // // // // // // //       stopStream();
// // // // // // // // //     }
// // // // // // // // //   }, [violationCount]);

// // // // // // // // //   // Handle WebRTC answer & ICE
// // // // // // // // //   useEffect(() => {
// // // // // // // // //     const handleAnswer = async ({ answer }) => {
// // // // // // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // // // // // //         try {
// // // // // // // // //           await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // // // // // //         } catch (err) {
// // // // // // // // //           console.error("Failed to set remote description:", err);
// // // // // // // // //         }
// // // // // // // // //       }
// // // // // // // // //     };

// // // // // // // // //     const handleIce = async ({ candidate }) => {
// // // // // // // // //       try {
// // // // // // // // //         if (pc.current && pc.current.remoteDescription) {
// // // // // // // // //           await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // // //         }
// // // // // // // // //       } catch (err) {
// // // // // // // // //         console.error("Failed to add ICE candidate:", err);
// // // // // // // // //       }
// // // // // // // // //     };

// // // // // // // // //     socket.on("admin-answer", handleAnswer);
// // // // // // // // //     socket.on("admin-ice", handleIce);

// // // // // // // // //     return () => {
// // // // // // // // //       socket.off("admin-answer", handleAnswer);
// // // // // // // // //       socket.off("admin-ice", handleIce);
// // // // // // // // //     };
// // // // // // // // //   }, [socket]);

// // // // // // // // //   // Capture AI frames every 3 seconds
// // // // // // // // //   useEffect(() => {
// // // // // // // // //     if (!started) return;
// // // // // // // // //     const interval = setInterval(() => {
// // // // // // // // //       captureFrame();
// // // // // // // // //     }, 3000);
// // // // // // // // //     return () => clearInterval(interval);
// // // // // // // // //   }, [started]);

// // // // // // // // //   const startStream = async () => {
// // // // // // // // //     try {
// // // // // // // // //       const stream = await navigator.mediaDevices.getUserMedia({
// // // // // // // // //         video: { width: 640, height: 480 },
// // // // // // // // //         audio: true
// // // // // // // // //       });
// // // // // // // // //       streamRef.current = stream;
// // // // // // // // //       if (videoRef.current) videoRef.current.srcObject = stream;

// // // // // // // // //       pc.current = new RTCPeerConnection({
// // // // // // // // //         iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // // //       });

// // // // // // // // //       stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));

// // // // // // // // //       pc.current.onicecandidate = (event) => {
// // // // // // // // //         if (event.candidate) socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // // // // // //       };

// // // // // // // // //       const offer = await pc.current.createOffer();
// // // // // // // // //       await pc.current.setLocalDescription(offer);
// // // // // // // // //       socket.emit("student-offer", { studentId, offer });

// // // // // // // // //       setStarted(true);
// // // // // // // // //       if (onStart) onStart();
// // // // // // // // //     } catch (err) {
// // // // // // // // //       console.error("Error accessing media devices:", err);
// // // // // // // // //     }
// // // // // // // // //   };

// // // // // // // // //   const stopStream = () => {
// // // // // // // // //     if (streamRef.current) {
// // // // // // // // //       streamRef.current.getTracks().forEach(track => track.stop());
// // // // // // // // //       streamRef.current = null;
// // // // // // // // //     }

// // // // // // // // //     if (pc.current) {
// // // // // // // // //       pc.current.close();
// // // // // // // // //       pc.current = null;
// // // // // // // // //     }

// // // // // // // // //     socket.emit("student-left", { studentId });

// // // // // // // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // // // // // // //     setStarted(false);
// // // // // // // // //     if (onStop) onStop();
// // // // // // // // //   };

// // // // // // // // //   // Capture frame & send to AI detection server
// // // // // // // // //   const captureFrame = async () => {
// // // // // // // // //     if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // // // // // // //     const canvas = document.createElement("canvas");
// // // // // // // // //     const width = 320;
// // // // // // // // //     const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // // // // // // //     canvas.width = width;
// // // // // // // // //     canvas.height = height;

// // // // // // // // //     const ctx = canvas.getContext("2d");
// // // // // // // // //     ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // // // // // // //     const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // // // // // //     try {
// // // // // // // // //       const res = await fetch("http://localhost:5001/detect", {
// // // // // // // // //         method: "POST",
// // // // // // // // //         headers: { "Content-Type": "application/json" },
// // // // // // // // //         body: JSON.stringify({ image: imageBase64 })
// // // // // // // // //       });

// // // // // // // // //       if (!res.ok) throw new Error(`AI server error: ${res.status}`);
// // // // // // // // //       const data = await res.json();

// // // // // // // // //       if (data.warning && socket) {
// // // // // // // // //         // ✅ ONLY ADDED: Increment local count
// // // // // // // // //         setViolationCount(prev => prev + 1);

// // // // // // // // //         // Emit violation to admin via socket
// // // // // // // // //         socket.emit("ai-violation-alert", {
// // // // // // // // //           studentId,
// // // // // // // // //           message: data.warning
// // // // // // // // //         });
// // // // // // // // //       }
// // // // // // // // //     } catch (err) {
// // // // // // // // //       console.error("AI Server not responding:", err.message);
// // // // // // // // //     }
// // // // // // // // //   };

// // // // // // // // //   return (
// // // // // // // // //     <div className="webcam-container">
// // // // // // // // //       <video
// // // // // // // // //         ref={videoRef}
// // // // // // // // //         autoPlay
// // // // // // // // //         playsInline
// // // // // // // // //         muted
// // // // // // // // //         className="video-stream"
// // // // // // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // // // // // //       />
// // // // // // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // // // // // //         {!started ? (
// // // // // // // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // // // // // // //         ) : (
// // // // // // // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // // // // // // //         )}
// // // // // // // // //       </div>
// // // // // // // // //     </div>
// // // // // // // // //   );
// // // // // // // // // };

// // // // // // // // // export default StudentWebcam;
// // // // // // // // // //correct one
// // // // // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // // // // //   const videoRef = useRef(null);
// // // // // // // //   const pc = useRef(null);
// // // // // // // //   const streamRef = useRef(null);
// // // // // // // //   const [started, setStarted] = useState(false);
// // // // // // // //   const [violationCount, setViolationCount] = useState(0);

// // // // // // // //   useEffect(() => {
// // // // // // // //     if (!studentId) return;
// // // // // // // //     socket.emit("student-join", { studentId });
// // // // // // // //     return () => {
// // // // // // // //       socket.emit("student-left", { studentId });
// // // // // // // //     };
// // // // // // // //   }, [studentId, socket]);

// // // // // // // //   useEffect(() => {
// // // // // // // //     if (submitted && started) stopStream();
// // // // // // // //   }, [submitted]);

// // // // // // // //   useEffect(() => {
// // // // // // // //     if (violationCount >= 3 && started) {
// // // // // // // //       alert(" ❌ Exam terminated due to 3 violations.");
// // // // // // // //       stopStream();
// // // // // // // //     }
// // // // // // // //   }, [violationCount]);

// // // // // // // //   useEffect(() => {
// // // // // // // //     const handleAnswer = async ({ answer }) => {
// // // // // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // // // // //         await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // // // // //       }
// // // // // // // //     };

// // // // // // // //     const handleIce = async ({ candidate }) => {
// // // // // // // //       if (pc.current && pc.current.remoteDescription) {
// // // // // // // //         await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // // // //       }
// // // // // // // //     };

// // // // // // // //     socket.on("admin-answer", handleAnswer);
// // // // // // // //     socket.on("admin-ice", handleIce);

// // // // // // // //     return () => {
// // // // // // // //       socket.off("admin-answer", handleAnswer);
// // // // // // // //       socket.off("admin-ice", handleIce);
// // // // // // // //     };
// // // // // // // //   }, [socket]);

// // // // // // // //  //mute and unmute

// // // // // // // //   useEffect(() => {
// // // // // // // //     if (!socket) return;

// // // // // // // //     const handleMute = () => {
// // // // // // // //       if (streamRef.current) {
// // // // // // // //         streamRef.current.getAudioTracks().forEach(track => {
// // // // // // // //           track.enabled = false;
// // // // // // // //         });
// // // // // // // //         alert("Admin has muted your microphone.");
// // // // // // // //       }
// // // // // // // //     };

// // // // // // // //     const handleUnmute = () => {
// // // // // // // //       if (streamRef.current) {
// // // // // // // //         streamRef.current.getAudioTracks().forEach(track => {
// // // // // // // //           track.enabled = true;
// // // // // // // //         });
// // // // // // // //         alert("Admin has unmuted your microphone.");
// // // // // // // //       }
// // // // // // // //     };

// // // // // // // //     socket.on("mute-audio", handleMute);
// // // // // // // //     socket.on("unmute-audio", handleUnmute);

// // // // // // // //     return () => {
// // // // // // // //       socket.off("mute-audio", handleMute);
// // // // // // // //       socket.off("unmute-audio", handleUnmute);
// // // // // // // //     };
// // // // // // // //   }, [socket]);

// // // // // // // //   useEffect(() => {
// // // // // // // //     if (!started) return;
// // // // // // // //     const interval = setInterval(() => {
// // // // // // // //       captureFrame();
// // // // // // // //     }, 1000);
// // // // // // // //     return () => clearInterval(interval);
// // // // // // // //   }, [started]);

// // // // // // // //   const startStream = async () => {
// // // // // // // //     const stream = await navigator.mediaDevices.getUserMedia({
// // // // // // // //       video: { width: 640, height: 480 },
// // // // // // // //       audio: true
// // // // // // // //     });

// // // // // // // //     streamRef.current = stream;
// // // // // // // //     videoRef.current.srcObject = stream;

// // // // // // // //     pc.current = new RTCPeerConnection({
// // // // // // // //       iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // // // //     });

// // // // // // // //     stream.getTracks().forEach(track => pc.current.addTrack(track, stream));

// // // // // // // //     pc.current.onicecandidate = (event) => {
// // // // // // // //       if (event.candidate) socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // // // // //     };

// // // // // // // //     const offer = await pc.current.createOffer();
// // // // // // // //     await pc.current.setLocalDescription(offer);
// // // // // // // //     socket.emit("student-offer", { studentId, offer });

// // // // // // // //     setStarted(true);
// // // // // // // //     if (onStart) onStart();
// // // // // // // //   };

// // // // // // // //   const stopStream = () => {
// // // // // // // //     if (streamRef.current) {
// // // // // // // //       streamRef.current.getTracks().forEach(track => track.stop());
// // // // // // // //       streamRef.current = null;
// // // // // // // //     }

// // // // // // // //     if (pc.current) {
// // // // // // // //       pc.current.close();
// // // // // // // //       pc.current = null;
// // // // // // // //     }

// // // // // // // //     socket.emit("student-left", { studentId });

// // // // // // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // // // // // //     setStarted(false);
// // // // // // // //     if (onStop) onStop();
// // // // // // // //   };

// // // // // // // //   const captureFrame = async () => {
// // // // // // // //     if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // // // // // //     const canvas = document.createElement("canvas");
// // // // // // // //     const width = 320;
// // // // // // // //     const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // // // // // //     canvas.width = width;
// // // // // // // //     canvas.height = height;

// // // // // // // //     const ctx = canvas.getContext("2d");
// // // // // // // //     ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // // // // // //     const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // // // // //     try {
// // // // // // // //       const res = await fetch("http://localhost:5001/detect", {
// // // // // // // //         method: "POST",
// // // // // // // //         headers: { "Content-Type": "application/json" },
// // // // // // // //         body: JSON.stringify({ image: imageBase64 })
// // // // // // // //       });

// // // // // // // //       const data = await res.json();

// // // // // // // //       if (data.warning && socket) {
// // // // // // // //         setViolationCount(prev => prev + 1);

// // // // // // // //         socket.emit("ai-violation-alert", {
// // // // // // // //           studentId,
// // // // // // // //           message: data.warning
// // // // // // // //         });
// // // // // // // //       }
// // // // // // // //     } catch (err) {
// // // // // // // //       console.error("AI Server not responding:", err.message);
// // // // // // // //     }
// // // // // // // //   };

// // // // // // // //   return (
// // // // // // // //     <div className="webcam-container">
// // // // // // // //       <video
// // // // // // // //         ref={videoRef}
// // // // // // // //         autoPlay
// // // // // // // //         playsInline
// // // // // // // //         muted
// // // // // // // //         className="video-stream"
// // // // // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // // // // //       />
// // // // // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // // // // //         {!started ? (
// // // // // // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // // // // // //         ) : (
// // // // // // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // // // // // //         )}
// // // // // // // //       </div>
// // // // // // // //     </div>
// // // // // // // //   );
// // // // // // // // };

// // // // // // // // export default StudentWebcam;
// // // // // // // // //correct yeterday one
// // // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // // //   const videoRef = useRef(null);
// // // // // //   const pc = useRef(null);
// // // // // //   const streamRef = useRef(null);
// // // // // //   const audioContextRef = useRef(null);
// // // // // //   const analyserRef = useRef(null);
// // // // // //   const voiceIntervalRef = useRef(null);

// // // // // //   const [started, setStarted] = useState(false);
// // // // // //   const [violationCount, setViolationCount] = useState(0);

// // // // // //   useEffect(() => {
// // // // // //     if (!studentId) return;
// // // // // //     socket.emit("student-join", { studentId });
// // // // // //     return () => {
// // // // // //       socket.emit("student-left", { studentId });
// // // // // //     };
// // // // // //   }, [studentId, socket]);

// // // // // //   useEffect(() => {
// // // // // //     if (submitted && started) stopStream();
// // // // // //   }, [submitted]);

// // // // // //   useEffect(() => {
// // // // // //     if (violationCount >= 3 && started) {
// // // // // //       alert(" ❌ Exam terminated due to 3 violations.");
// // // // // //       stopStream();
// // // // // //     }
// // // // // //   }, [violationCount]);

// // // // // //   useEffect(() => {
// // // // // //     const handleAnswer = async ({ answer }) => {
// // // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // // //         await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // // //       }
// // // // // //     };

// // // // // //     const handleIce = async ({ candidate }) => {
// // // // // //       if (pc.current && pc.current.remoteDescription) {
// // // // // //         await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // // //       }
// // // // // //     };

// // // // // //     socket.on("admin-answer", handleAnswer);
// // // // // //     socket.on("admin-ice", handleIce);

// // // // // //     return () => {
// // // // // //       socket.off("admin-answer", handleAnswer);
// // // // // //       socket.off("admin-ice", handleIce);
// // // // // //     };
// // // // // //   }, [socket]);

// // // // // //   // Mute and Unmute
// // // // // //   useEffect(() => {
// // // // // //     if (!socket) return;

// // // // // //     const handleMute = () => {
// // // // // //       if (streamRef.current) {
// // // // // //         streamRef.current.getAudioTracks().forEach(track => {
// // // // // //           track.enabled = false;
// // // // // //         });
// // // // // //         alert("Admin has muted your microphone.");
// // // // // //       }
// // // // // //     };

// // // // // //     const handleUnmute = () => {
// // // // // //       if (streamRef.current) {
// // // // // //         streamRef.current.getAudioTracks().forEach(track => {
// // // // // //           track.enabled = true;
// // // // // //         });
// // // // // //         alert("Admin has unmuted your microphone.");
// // // // // //       }
// // // // // //     };

// // // // // //     socket.on("mute-audio", handleMute);
// // // // // //     socket.on("unmute-audio", handleUnmute);

// // // // // //     return () => {
// // // // // //       socket.off("mute-audio", handleMute);
// // // // // //       socket.off("unmute-audio", handleUnmute);
// // // // // //     };
// // // // // //   }, [socket]);

// // // // // //   useEffect(() => {
// // // // // //     if (!started) return;
// // // // // //     const interval = setInterval(() => {
// // // // // //       captureFrame();
// // // // // //     }, 1000);
// // // // // //     return () => clearInterval(interval);
// // // // // //   }, [started]);

// // // // // //   // ✅ VOICE DETECTION ADDED (NO LOGIC CHANGED)
// // // // // //   useEffect(() => {
// // // // // //     if (!started || !streamRef.current) return;

// // // // // //     audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
// // // // // //     analyserRef.current = audioContextRef.current.createAnalyser();

// // // // // //     const microphone = audioContextRef.current.createMediaStreamSource(streamRef.current);
// // // // // //     microphone.connect(analyserRef.current);

// // // // // //     const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

// // // // // //     voiceIntervalRef.current = setInterval(() => {
// // // // // //       analyserRef.current.getByteFrequencyData(dataArray);
// // // // // //       const volume =
// // // // // //         dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

// // // // // //       // Adjust sensitivity if needed
// // // // // //       if (volume > 60) {
// // // // // //         setViolationCount(prev => prev + 1);

// // // // // //         if (socket) {
// // // // // //           socket.emit("ai-violation-alert", {
// // // // // //             studentId,
// // // // // //             message: "Voice detected"
// // // // // //           });
// // // // // //         }
// // // // // //       }
// // // // // //     }, 3000);

// // // // // //     return () => {
// // // // // //       if (voiceIntervalRef.current) {
// // // // // //         clearInterval(voiceIntervalRef.current);
// // // // // //       }
// // // // // //     };
// // // // // //   }, [started]);

// // // // // //   const startStream = async () => {
// // // // // //     const stream = await navigator.mediaDevices.getUserMedia({
// // // // // //       video: { width: 640, height: 480 },
// // // // // //       audio: true
// // // // // //     });

// // // // // //     streamRef.current = stream;
// // // // // //     videoRef.current.srcObject = stream;

// // // // // //     pc.current = new RTCPeerConnection({
// // // // // //       iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
// // // // // //     });

// // // // // //     stream.getTracks().forEach(track => pc.current.addTrack(track, stream));

// // // // // //     pc.current.onicecandidate = (event) => {
// // // // // //       if (event.candidate)
// // // // // //         socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // // //     };

// // // // // //     const offer = await pc.current.createOffer();
// // // // // //     await pc.current.setLocalDescription(offer);
// // // // // //     socket.emit("student-offer", { studentId, offer });

// // // // // //     setStarted(true);
// // // // // //     if (onStart) onStart();
// // // // // //   };

// // // // // //   const stopStream = () => {
// // // // // //     if (streamRef.current) {
// // // // // //       streamRef.current.getTracks().forEach(track => track.stop());
// // // // // //       streamRef.current = null;
// // // // // //     }

// // // // // //     if (pc.current) {
// // // // // //       pc.current.close();
// // // // // //       pc.current = null;
// // // // // //     }

// // // // // //     if (audioContextRef.current) {
// // // // // //       audioContextRef.current.close();
// // // // // //       audioContextRef.current = null;
// // // // // //     }

// // // // // //     if (voiceIntervalRef.current) {
// // // // // //       clearInterval(voiceIntervalRef.current);
// // // // // //       voiceIntervalRef.current = null;
// // // // // //     }

// // // // // //     socket.emit("student-left", { studentId });

// // // // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // // // //     setStarted(false);
// // // // // //     if (onStop) onStop();
// // // // // //   };

// // // // // //   const captureFrame = async () => {
// // // // // //     if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // // // //     const canvas = document.createElement("canvas");
// // // // // //     const width = 320;
// // // // // //     const height =
// // // // // //       (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // // // //     canvas.width = width;
// // // // // //     canvas.height = height;

// // // // // //     const ctx = canvas.getContext("2d");
// // // // // //     ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // // // //     const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // // //     try {
// // // // // //       const res = await fetch("http://localhost:5001/detect", {
// // // // // //         method: "POST",
// // // // // //         headers: { "Content-Type": "application/json" },
// // // // // //         body: JSON.stringify({ image: imageBase64 })
// // // // // //       });

// // // // // //       const data = await res.json();

// // // // // //       if (data.warning && socket) {
// // // // // //         setViolationCount(prev => prev + 1);

// // // // // //         socket.emit("ai-violation-alert", {
// // // // // //           studentId,
// // // // // //           message: data.warning
// // // // // //         });
// // // // // //       }
// // // // // //     } catch (err) {
// // // // // //       console.error("AI Server not responding:", err.message);
// // // // // //     }
// // // // // //   };

// // // // // //   return (
// // // // // //     <div className="webcam-container">
// // // // // //       <video
// // // // // //         ref={videoRef}
// // // // // //         autoPlay
// // // // // //         playsInline
// // // // // //         muted
// // // // // //         className="video-stream"
// // // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // // //       />
// // // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // // //         {!started ? (
// // // // // //           <button onClick={startStream} className="pro-btn">
// // // // // //             Start Live Proctoring
// // // // // //           </button>
// // // // // //         ) : (
// // // // // //           <button onClick={stopStream} className="pro-btn stop">
// // // // // //             Stop Webcam
// // // // // //           </button>
// // // // // //         )}
// // // // // //       </div>
// // // // // //     </div>
// // // // // //   );
// // // // // // };

// // // // // // export default StudentWebcam;
// // // // // // //corrct voice detector(1)adding admin

// // // // // import React, { useRef, useEffect, useState } from "react";

// // // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // // //   const videoRef = useRef(null);
// // // // //   const pc = useRef(null);
// // // // //   const streamRef = useRef(null);
// // // // //   const audioContextRef = useRef(null);
// // // // //   const analyserRef = useRef(null);
// // // // //   const voiceIntervalRef = useRef(null);

// // // // //   const [started, setStarted] = useState(false);
// // // // //   const [violationCount, setViolationCount] = useState(0);
// // // // //   const [facesDetected, setFacesDetected] = useState(0);
// // // // //   const [phoneDetected, setPhoneDetected] = useState(false);
// // // // //   const [phoneCount, setPhoneCount] = useState(0);
// // // // //   const [voiceDetected, setVoiceDetected] = useState(false);

// // // // //   useEffect(() => {
// // // // //     if (!studentId) return;
// // // // //     socket.emit("student-join", { studentId });

// // // // //     return () => {
// // // // //       socket.emit("student-left", { studentId });
// // // // //     };
// // // // //   }, [studentId, socket]);

// // // // //   // Stop stream when submitted
// // // // //   useEffect(() => {
// // // // //     if (submitted && started) stopStream();
// // // // //   }, [submitted]);

// // // // //   // Stop exam after 3 violations
// // // // //   useEffect(() => {
// // // // //     if (violationCount >= 3 && started) {
// // // // //       alert(" ❌ Exam terminated due to 3 violations.");
// // // // //       stopStream();
// // // // //     }
// // // // //   }, [violationCount]);

// // // // //   // Handle admin mute/unmute
// // // // //   useEffect(() => {
// // // // //     if (!socket) return;

// // // // //     const handleMute = () => {
// // // // //       if (streamRef.current) {
// // // // //         streamRef.current.getAudioTracks().forEach(track => track.enabled = false);
// // // // //         alert("Admin has muted your microphone.");
// // // // //       }
// // // // //     };

// // // // //     const handleUnmute = () => {
// // // // //       if (streamRef.current) {
// // // // //         streamRef.current.getAudioTracks().forEach(track => track.enabled = true);
// // // // //         alert("Admin has unmuted your microphone.");
// // // // //       }
// // // // //     };

// // // // //     socket.on("mute-audio", handleMute);
// // // // //     socket.on("unmute-audio", handleUnmute);

// // // // //     return () => {
// // // // //       socket.off("mute-audio", handleMute);
// // // // //       socket.off("unmute-audio", handleUnmute);
// // // // //     };
// // // // //   }, [socket]);

// // // // //   // Handle admin WebRTC answer & ICE
// // // // //   useEffect(() => {
// // // // //     const handleAnswer = async ({ answer }) => {
// // // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // // //         await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // // //       }
// // // // //     };
// // // // //     const handleIce = async ({ candidate }) => {
// // // // //       if (pc.current && pc.current.remoteDescription) {
// // // // //         await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // // //       }
// // // // //     };

// // // // //     socket.on("admin-answer", handleAnswer);
// // // // //     socket.on("admin-ice", handleIce);

// // // // //     return () => {
// // // // //       socket.off("admin-answer", handleAnswer);
// // // // //       socket.off("admin-ice", handleIce);
// // // // //     };
// // // // //   }, [socket]);

// // // // //   const startStream = async () => {
// // // // //     const stream = await navigator.mediaDevices.getUserMedia({
// // // // //       video: { width: 640, height: 480 },
// // // // //       audio: true
// // // // //     });

// // // // //     streamRef.current = stream;
// // // // //     videoRef.current.srcObject = stream;

// // // // //     // WebRTC peer connection
// // // // //     pc.current = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // // //     stream.getTracks().forEach(track => pc.current.addTrack(track, stream));

// // // // //     pc.current.onicecandidate = (event) => {
// // // // //       if (event.candidate)
// // // // //         socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // // //     };

// // // // //     const offer = await pc.current.createOffer();
// // // // //     await pc.current.setLocalDescription(offer);
// // // // //     socket.emit("student-offer", { studentId, offer });

// // // // //     setStarted(true);
// // // // //     if (onStart) onStart();

// // // // //     startVoiceDetection(stream);
// // // // //     startFrameCapture();
// // // // //   };

// // // // //   const stopStream = () => {
// // // // //     if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
// // // // //     if (pc.current) pc.current.close();
// // // // //     if (audioContextRef.current) audioContextRef.current.close();
// // // // //     if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);

// // // // //     socket.emit("student-left", { studentId });

// // // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // // //     setStarted(false);
// // // // //     if (onStop) onStop();
// // // // //   };

// // // // //   // ------------------- VOICE DETECTION -------------------
// // // // //   const startVoiceDetection = (stream) => {
// // // // //     audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
// // // // //     analyserRef.current = audioContextRef.current.createAnalyser();

// // // // //     const microphone = audioContextRef.current.createMediaStreamSource(stream);
// // // // //     microphone.connect(analyserRef.current);

// // // // //     const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

// // // // //     voiceIntervalRef.current = setInterval(() => {
// // // // //       analyserRef.current.getByteFrequencyData(dataArray);
// // // // //       const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

// // // // //       if (volume > 60) { // threshold
// // // // //         setViolationCount(prev => prev + 1);
// // // // //         setVoiceDetected(true);

// // // // //         socket.emit("voice-violation", { studentId });

// // // // //         // Update session stats on server
// // // // //         socket.emit("ai-violation-alert", {
// // // // //           studentId,
// // // // //           message: "Voice detected",
// // // // //           facesDetected,
// // // // //           phoneDetected,
// // // // //           phoneCount
// // // // //         });
// // // // //       }
// // // // //     }, 3000);
// // // // //   };

// // // // //   // ------------------- FRAME CAPTURE (Faces/Phone) -------------------
// // // // //   const startFrameCapture = () => {
// // // // //     const interval = setInterval(async () => {
// // // // //       if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // // //       const canvas = document.createElement("canvas");
// // // // //       const width = 320;
// // // // //       const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // // //       canvas.width = width;
// // // // //       canvas.height = height;

// // // // //       const ctx = canvas.getContext("2d");
// // // // //       ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // // //       const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // // //       try {
// // // // //         const res = await fetch("http://localhost:5001/detect", {
// // // // //           method: "POST",
// // // // //           headers: { "Content-Type": "application/json" },
// // // // //           body: JSON.stringify({ image: imageBase64 })
// // // // //         });

// // // // //         const data = await res.json();

// // // // //         if (data) {
// // // // //           setViolationCount(prev => data.warning ? prev + 1 : prev);
// // // // //           setFacesDetected(data.facesDetected || 0);
// // // // //           setPhoneDetected(data.phoneDetected || false);
// // // // //           setPhoneCount(data.phoneCount || 0);

// // // // //           if (data.warning) {
// // // // //             socket.emit("ai-violation-alert", {
// // // // //               studentId,
// // // // //               message: data.warning,
// // // // //               facesDetected: data.facesDetected,
// // // // //               phoneDetected: data.phoneDetected,
// // // // //               phoneCount: data.phoneCount
// // // // //             });
// // // // //           }
// // // // //         }
// // // // //       } catch (err) {
// // // // //         console.error("AI server not responding:", err.message);
// // // // //       }
// // // // //     }, 1000);

// // // // //     return () => clearInterval(interval);
// // // // //   };

// // // // //   return (
// // // // //     <div className="webcam-container">
// // // // //       <video
// // // // //         ref={videoRef}
// // // // //         autoPlay
// // // // //         playsInline
// // // // //         muted
// // // // //         className="video-stream"
// // // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // // //       />
// // // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // // //         {!started ? (
// // // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // // //         ) : (
// // // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // // //         )}
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export default StudentWebcam;
// // // // // //coming
// // // // // ==================== StudentWebcam.jsx ====================
// // // // import React, { useRef, useEffect, useState } from "react";

// // // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // // //   const videoRef = useRef(null);
// // // //   const pc = useRef(null);
// // // //   const streamRef = useRef(null);
// // // //   const audioContextRef = useRef(null);
// // // //   const analyserRef = useRef(null);
// // // //   const voiceIntervalRef = useRef(null);

// // // //   const [started, setStarted] = useState(false);
// // // //   const [violationCount, setViolationCount] = useState(0);
// // // //   const [facesDetected, setFacesDetected] = useState(0);
// // // //   const [phoneDetected, setPhoneDetected] = useState(false);
// // // //   const [phoneCount, setPhoneCount] = useState(0);
// // // //   const [voiceDetected, setVoiceDetected] = useState(false);

// // // //   useEffect(() => {
// // // //     if (!studentId) return;
// // // //     socket.emit("student-join", { studentId });

// // // //     return () => {
// // // //       socket.emit("student-left", { studentId });
// // // //     };
// // // //   }, [studentId, socket]);

// // // //   useEffect(() => {
// // // //     if (submitted && started) stopStream();
// // // //   }, [submitted]);

// // // //   useEffect(() => {
// // // //     if (violationCount >= 3 && started) {
// // // //       alert(" ❌ Exam terminated due to 3 violations.");
// // // //       stopStream();
// // // //     }
// // // //   }, [violationCount]);

// // // //   useEffect(() => {
// // // //     if (!socket) return;

// // // //     const handleMute = () => {
// // // //       if (streamRef.current) {
// // // //         streamRef.current.getAudioTracks().forEach(track => track.enabled = false);
// // // //         alert("Admin has muted your microphone.");
// // // //       }
// // // //     };

// // // //     const handleUnmute = () => {
// // // //       if (streamRef.current) {
// // // //         streamRef.current.getAudioTracks().forEach(track => track.enabled = true);
// // // //         alert("Admin has unmuted your microphone.");
// // // //       }
// // // //     };

// // // //     socket.on("mute-audio", handleMute);
// // // //     socket.on("unmute-audio", handleUnmute);

// // // //     return () => {
// // // //       socket.off("mute-audio", handleMute);
// // // //       socket.off("unmute-audio", handleUnmute);
// // // //     };
// // // //   }, [socket]);

// // // //   useEffect(() => {
// // // //     const handleAnswer = async ({ answer }) => {
// // // //       if (pc.current && pc.current.signalingState === "have-local-offer") {
// // // //         await pc.current.setRemoteDescription(new RTCSessionDescription(answer));
// // // //       }
// // // //     };
// // // //     const handleIce = async ({ candidate }) => {
// // // //       if (pc.current && pc.current.remoteDescription) {
// // // //         await pc.current.addIceCandidate(new RTCIceCandidate(candidate));
// // // //       }
// // // //     };

// // // //     socket.on("admin-answer", handleAnswer);
// // // //     socket.on("admin-ice", handleIce);

// // // //     return () => {
// // // //       socket.off("admin-answer", handleAnswer);
// // // //       socket.off("admin-ice", handleIce);
// // // //     };
// // // //   }, [socket]);

// // // //   const startStream = async () => {
// // // //     const stream = await navigator.mediaDevices.getUserMedia({
// // // //       video: { width: 640, height: 480 },
// // // //       audio: true
// // // //     });

// // // //     streamRef.current = stream;
// // // //     videoRef.current.srcObject = stream;

// // // //     pc.current = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // // //     stream.getTracks().forEach(track => pc.current.addTrack(track, stream));

// // // //     pc.current.onicecandidate = (event) => {
// // // //       if (event.candidate)
// // // //         socket.emit("student-ice", { studentId, candidate: event.candidate });
// // // //     };

// // // //     const offer = await pc.current.createOffer();
// // // //     await pc.current.setLocalDescription(offer);
// // // //     socket.emit("student-offer", { studentId, offer });

// // // //     setStarted(true);
// // // //     if (onStart) onStart();

// // // //     startVoiceDetection(stream);
// // // //     startFrameCapture();
// // // //   };

// // // //   const stopStream = () => {
// // // //     if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
// // // //     if (pc.current) pc.current.close();
// // // //     if (audioContextRef.current) audioContextRef.current.close();
// // // //     if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);

// // // //     socket.emit("student-left", { studentId });

// // // //     if (videoRef.current) videoRef.current.srcObject = null;

// // // //     setStarted(false);
// // // //     if (onStop) onStop();
// // // //   };

// // // //   // ------------------- VOICE DETECTION -------------------
// // // //   const startVoiceDetection = (stream) => {
// // // //     audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
// // // //     analyserRef.current = audioContextRef.current.createAnalyser();

// // // //     const microphone = audioContextRef.current.createMediaStreamSource(stream);
// // // //     microphone.connect(analyserRef.current);

// // // //     const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

// // // //     voiceIntervalRef.current = setInterval(() => {
// // // //       analyserRef.current.getByteFrequencyData(dataArray);
// // // //       const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

// // // //       if (volume > 60) {
// // // //         setViolationCount(prev => prev + 1);
// // // //         setVoiceDetected(true);

// // // //         socket.emit("ai-violation-alert", {
// // // //           studentId,
// // // //           message: "Voice detected",
// // // //           facesDetected,
// // // //           phoneDetected,
// // // //           phoneCount,
// // // //           voiceDetected: true
// // // //         });
// // // //       }
// // // //     }, 3000);
// // // //   };

// // // //   // ------------------- FRAME CAPTURE (Faces/Phone) -------------------
// // // //   const startFrameCapture = () => {
// // // //     const interval = setInterval(async () => {
// // // //       if (!videoRef.current || videoRef.current.readyState < 2) return;

// // // //       const canvas = document.createElement("canvas");
// // // //       const width = 320;
// // // //       const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // // //       canvas.width = width;
// // // //       canvas.height = height;

// // // //       const ctx = canvas.getContext("2d");
// // // //       ctx.drawImage(videoRef.current, 0, 0, width, height);

// // // //       const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);

// // // //       try {
// // // //         const res = await fetch("http://localhost:5001/detect", {
// // // //           method: "POST",
// // // //           headers: { "Content-Type": "application/json" },
// // // //           body: JSON.stringify({ image: imageBase64 })
// // // //         });

// // // //         const data = await res.json();
// // // //         if (data) {
// // // //           if (data.warning) setViolationCount(prev => prev + 1);

// // // //           setFacesDetected(data.facesDetected || 0);
// // // //           setPhoneDetected(data.phoneDetected || false);
// // // //           setPhoneCount(data.phoneCount || 0);

// // // //           socket.emit("ai-violation-alert", {
// // // //             studentId,
// // // //             message: data.warning || "Face/Phone detected",
// // // //             facesDetected: data.facesDetected || 0,
// // // //             phoneDetected: data.phoneDetected || false,
// // // //             phoneCount: data.phoneCount || 0,
// // // //             voiceDetected
// // // //           });
// // // //         }
// // // //       } catch (err) {
// // // //         console.error("AI server not responding:", err.message);
// // // //       }
// // // //     }, 1000);

// // // //     return () => clearInterval(interval);
// // // //   };

// // // //   return (
// // // //     <div className="webcam-container">
// // // //       <video
// // // //         ref={videoRef}
// // // //         autoPlay
// // // //         playsInline
// // // //         muted
// // // //         className="video-stream"
// // // //         style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}
// // // //       />
// // // //       <div className="controls" style={{ marginTop: "10px" }}>
// // // //         {!started ? (
// // // //           <button onClick={startStream} className="pro-btn">Start Live Proctoring</button>
// // // //         ) : (
// // // //           <button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>
// // // //         )}
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // };

// // // // export default StudentWebcam;
// // // import React, { useRef, useEffect, useState } from "react";

// // // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// // //   const videoRef = useRef(null);
// // //   const pc = useRef(null);
// // //   const streamRef = useRef(null);
// // //   const audioContextRef = useRef(null);
// // //   const analyserRef = useRef(null);
// // //   const voiceIntervalRef = useRef(null);

// // //   const [started, setStarted] = useState(false);
// // //   const [violationCount, setViolationCount] = useState(0);
// // //   const [facesDetected, setFacesDetected] = useState(0);
// // //   const [phoneDetected, setPhoneDetected] = useState(false);
// // //   const [phoneCount, setPhoneCount] = useState(0);
// // //   const [voiceDetected, setVoiceDetected] = useState(false);

// // //   useEffect(() => {
// // //     if (!studentId) return;
// // //     socket.emit("student-join", { studentId });
// // //     return () => { socket.emit("student-left", { studentId }); };
// // //   }, [studentId, socket]);

// // //   useEffect(() => { if (submitted && started) stopStream(); }, [submitted]);
// // //   useEffect(() => {
// // //     if (violationCount >= 3 && started) {
// // //       alert("❌ Exam terminated due to 3 violations.");
// // //       stopStream();
// // //     }
// // //   }, [violationCount]);

// // //   useEffect(() => {
// // //     if (!socket) return;
// // //     const handleMute = () => { if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = false); alert("Admin muted your microphone."); };
// // //     const handleUnmute = () => { if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = true); alert("Admin unmuted your microphone."); };
// // //     socket.on("mute-audio", handleMute);
// // //     socket.on("unmute-audio", handleUnmute);
// // //     return () => { socket.off("mute-audio", handleMute); socket.off("unmute-audio", handleUnmute); };
// // //   }, [socket]);

// // //   useEffect(() => {
// // //     const handleAnswer = async ({ answer }) => { if (pc.current && pc.current.signalingState === "have-local-offer") await pc.current.setRemoteDescription(new RTCSessionDescription(answer)); };
// // //     const handleIce = async ({ candidate }) => { if (pc.current && pc.current.remoteDescription) await pc.current.addIceCandidate(new RTCIceCandidate(candidate)); };
// // //     socket.on("admin-answer", handleAnswer);
// // //     socket.on("admin-ice", handleIce);
// // //     return () => { socket.off("admin-answer", handleAnswer); socket.off("admin-ice", handleIce); };
// // //   }, [socket]);

// // //   const startStream = async () => {
// // //     const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
// // //     streamRef.current = stream;
// // //     videoRef.current.srcObject = stream;

// // //     pc.current = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// // //     stream.getTracks().forEach(track => pc.current.addTrack(track, stream));
// // //     pc.current.onicecandidate = e => { if (e.candidate) socket.emit("student-ice", { studentId, candidate: e.candidate }); };

// // //     const offer = await pc.current.createOffer();
// // //     await pc.current.setLocalDescription(offer);
// // //     socket.emit("student-offer", { studentId, offer });

// // //     setStarted(true); if (onStart) onStart();
// // //     startVoiceDetection(stream);
// // //     startFrameCapture();
// // //   };

// // //   const stopStream = () => {
// // //     if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
// // //     if (pc.current) pc.current.close();
// // //     if (audioContextRef.current) audioContextRef.current.close();
// // //     if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);
// // //     socket.emit("student-left", { studentId });
// // //     if (videoRef.current) videoRef.current.srcObject = null;
// // //     setStarted(false); if (onStop) onStop();
// // //   };

// // //   const startVoiceDetection = (stream) => {
// // //     audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
// // //     analyserRef.current = audioContextRef.current.createAnalyser();
// // //     const mic = audioContextRef.current.createMediaStreamSource(stream);
// // //     mic.connect(analyserRef.current);

// // //     const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
// // //     voiceIntervalRef.current = setInterval(() => {
// // //       analyserRef.current.getByteFrequencyData(dataArray);
// // //       const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
// // //       if (volume > 60) {
// // //         setViolationCount(prev => prev + 1);
// // //         setVoiceDetected(true);

// // //         socket.emit("ai-violation-alert", {
// // //           studentId,
// // //           message: "Voice detected",
// // //           facesDetected,
// // //           phoneDetected,
// // //           phoneCount,
// // //           voiceDetected: true
// // //         });
// // //       }
// // //     }, 3000);
// // //   };

// // //   const startFrameCapture = () => {
// // //     const interval = setInterval(async () => {
// // //       if (!videoRef.current || videoRef.current.readyState < 2) return;
// // //       const canvas = document.createElement("canvas");
// // //       const width = 320;
// // //       const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// // //       canvas.width = width; canvas.height = height;
// // //       const ctx = canvas.getContext("2d");
// // //       ctx.drawImage(videoRef.current, 0, 0, width, height);

// // //       const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);
// // //       try {
// // //         const res = await fetch("http://localhost:5001/detect", {
// // //           method: "POST",
// // //           headers: { "Content-Type": "application/json" },
// // //           body: JSON.stringify({ image: imageBase64 })
// // //         });
// // //         const data = await res.json();
// // //         if (data) {
// // //           setViolationCount(prev => data.warning ? prev + 1 : prev);
// // //           setFacesDetected(data.facesDetected || 0);
// // //           setPhoneDetected(data.phoneDetected || false);
// // //           setPhoneCount(data.phoneCount || 0);

// // //           if (data.warning) socket.emit("ai-violation-alert", {
// // //             studentId,
// // //             message: data.warning,
// // //             facesDetected: data.facesDetected,
// // //             phoneDetected: data.phoneDetected,
// // //             phoneCount: data.phoneCount,
// // //             voiceDetected
// // //           });
// // //         }
// // //       } catch (err) { console.error("AI server not responding:", err.message); }
// // //     }, 1000);
// // //     return () => clearInterval(interval);
// // //   };

// // //   return (
// // //     <div className="webcam-container">
// // //       <video ref={videoRef} autoPlay playsInline muted className="video-stream" style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}/>
// // //       <div className="controls" style={{ marginTop: "10px" }}>
// // //         {!started ? (<button onClick={startStream} className="pro-btn">Start Live Proctoring</button>) : (<button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>)}
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default StudentWebcam;
// // // // s and s and a
// // import React, { useRef, useEffect, useState } from "react";

// // const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
// //   const videoRef = useRef(null);
// //   const pc = useRef(null);
// //   const streamRef = useRef(null);
// //   const audioContextRef = useRef(null);
// //   const analyserRef = useRef(null);
// //   const voiceIntervalRef = useRef(null);
// //   const frameIntervalRef = useRef(null);

// //   const [started, setStarted] = useState(false);
// //   const [violationCount, setViolationCount] = useState(0);
// //   const [facesDetected, setFacesDetected] = useState(0);
// //   const [phoneDetected, setPhoneDetected] = useState(false);
// //   const [phoneCount, setPhoneCount] = useState(0);
// //   const [voiceDetected, setVoiceDetected] = useState(false);

// //   // ===== JOIN SOCKET =====
// //   useEffect(() => {
// //     if (!studentId) return;
// //     socket.emit("student-join", { studentId });
// //     return () => { socket.emit("student-left", { studentId }); };
// //   }, [studentId, socket]);

// //   // ===== STOP STREAM IF SUBMITTED =====
// //   useEffect(() => { if (submitted && started) stopStream(); }, [submitted]);

// //   // ===== TERMINATE EXAM AFTER 3 VIOLATIONS =====
// //   useEffect(() => {
// //     if (violationCount >= 3 && started) {
// //       alert("❌ Exam terminated due to 3 violations.");
// //       stopStream();
// //     }
// //   }, [violationCount]);

// //   // ===== HANDLE ADMIN MUTE =====
// //   useEffect(() => {
// //     if (!socket) return;
// //     const handleMute = () => { 
// //       if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = false);
// //       alert("Admin muted your microphone."); 
// //     };
// //     const handleUnmute = () => { 
// //       if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = true);
// //       alert("Admin unmuted your microphone."); 
// //     };
// //     socket.on("mute-audio", handleMute);
// //     socket.on("unmute-audio", handleUnmute);
// //     return () => { socket.off("mute-audio", handleMute); socket.off("unmute-audio", handleUnmute); };
// //   }, [socket]);

// //   // ===== HANDLE WEBRTC ANSWER & ICE =====
// //   useEffect(() => {
// //     const handleAnswer = async ({ answer }) => { 
// //       if (pc.current && pc.current.signalingState === "have-local-offer") 
// //         await pc.current.setRemoteDescription(new RTCSessionDescription(answer)); 
// //     };
// //     const handleIce = async ({ candidate }) => { 
// //       if (pc.current && pc.current.remoteDescription) 
// //         await pc.current.addIceCandidate(new RTCIceCandidate(candidate)); 
// //     };
// //     socket.on("admin-answer", handleAnswer);
// //     socket.on("admin-ice", handleIce);
// //     return () => { socket.off("admin-answer", handleAnswer); socket.off("admin-ice", handleIce); };
// //   }, [socket]);

// //   // ===== START LIVE STREAM =====
// //   const startStream = async () => {
// //     const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
// //     streamRef.current = stream;
// //     videoRef.current.srcObject = stream;

// //     pc.current = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
// //     stream.getTracks().forEach(track => pc.current.addTrack(track, stream));
// //     pc.current.onicecandidate = e => { if (e.candidate) socket.emit("student-ice", { studentId, candidate: e.candidate }); };

// //     const offer = await pc.current.createOffer();
// //     await pc.current.setLocalDescription(offer);
// //     socket.emit("student-offer", { studentId, offer });

// //     setStarted(true);
// //     if (onStart) onStart();
// //     startVoiceDetection(stream);
// //     startFrameCapture();
// //   };

// //   // ===== STOP STREAM =====
// //   const stopStream = () => {
// //     if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
// //     if (pc.current) pc.current.close();
// //     if (audioContextRef.current) audioContextRef.current.close();
// //     if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);
// //     if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);

// //     socket.emit("student-left", { studentId });
// //     if (videoRef.current) videoRef.current.srcObject = null;

// //     setStarted(false);
// //     if (onStop) onStop();
// //   };

// //   // ===== VOICE DETECTION =====
// //   const startVoiceDetection = (stream) => {
// //     audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
// //     analyserRef.current = audioContextRef.current.createAnalyser();
// //     const mic = audioContextRef.current.createMediaStreamSource(stream);
// //     mic.connect(analyserRef.current);

// //     const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
// //     voiceIntervalRef.current = setInterval(() => {
// //       analyserRef.current.getByteFrequencyData(dataArray);
// //       const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
// //       if (volume > 60) {
// //         setViolationCount(prev => prev + 1);
// //         setVoiceDetected(true);

// //         socket.emit("ai-violation-alert", {
// //           studentId,
// //           message: "Voice detected",
// //           facesDetected,
// //           phoneDetected,
// //           phoneCount,
// //           voiceDetected: true
// //         });
// //       }
// //     }, 1000);
// //   };

// //   // ===== FRAME CAPTURE FOR AI DETECTION =====
// //   const startFrameCapture = () => {
// //     frameIntervalRef.current = setInterval(async () => {
// //       if (!videoRef.current || videoRef.current.readyState < 2) return;
// //       const canvas = document.createElement("canvas");
// //       const width = 320;
// //       const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
// //       canvas.width = width; canvas.height = height;
// //       const ctx = canvas.getContext("2d");
// //       ctx.drawImage(videoRef.current, 0, 0, width, height);

// //       const imageBase64 = canvas.toDataURL("image/jpeg", 0.7);
// //       try {
// //         const res = await fetch("http://localhost:5001/detect", {
// //           method: "POST",
// //           headers: { "Content-Type": "application/json" },
// //           body: JSON.stringify({ image: imageBase64 })
// //         });
// //         const data = await res.json();
// //         if (data) {
// //           setViolationCount(prev => data.warning ? prev + 1 : prev);
// //           setFacesDetected(data.facesDetected || 0);
// //           setPhoneDetected(data.phoneDetected || false);
// //           setPhoneCount(data.phoneCount || 0);

// //           if (data.warning) socket.emit("ai-violation-alert", {
// //             studentId,
// //             message: data.warning,
// //             facesDetected: data.facesDetected,
// //             phoneDetected: data.phoneDetected,
// //             phoneCount: data.phoneCount,
// //             voiceDetected
// //           });
// //         }
// //       } catch (err) { console.error("AI server not responding:", err.message); }
// //     }, 1000);
// //   };

// //   return (
// //     <div className="webcam-container">
// //       <video ref={videoRef} autoPlay playsInline muted className="video-stream" style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}/>
// //       <div className="controls" style={{ marginTop: "10px" }}>
// //         {!started 
// //           ? (<button onClick={startStream} className="pro-btn">Start Live Proctoring</button>) 
// //           : (<button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>)}
// //       </div>
// //     </div>
// //   );
// // };

// // export default StudentWebcam;
// // //1
// import React, { useRef, useEffect, useState } from "react";

// const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
//   const videoRef = useRef(null);
//   const pc = useRef(null);
//   const streamRef = useRef(null);
//   const audioContextRef = useRef(null);
//   const analyserRef = useRef(null);
//   const voiceIntervalRef = useRef(null);
//   const frameIntervalRef = useRef(null);

//   // PROFESSIONAL FIX: Using Refs to track real-time values for Socket Emissions
//   const facesRef = useRef(1);
//   const phoneRef = useRef(false);
//   const voiceRef = useRef(false);

//   const [started, setStarted] = useState(false);
//   const [violationCount, setViolationCount] = useState(0);

//   // ===== JOIN SOCKET =====
//   useEffect(() => {
//     if (!studentId) return;
//     socket.emit("student-join", { studentId });
//     return () => { socket.emit("student-left", { studentId }); };
//   }, [studentId, socket]);

//   // ===== STOP STREAM IF SUBMITTED =====
//   useEffect(() => { if (submitted && started) stopStream(); }, [submitted, started]);

//   // ===== TERMINATE EXAM AFTER 3 VIOLATIONS =====
//   useEffect(() => {
//     if (violationCount >= 3 && started) {
//       alert("❌ Exam terminated due to many violations.");
//       stopStream();
//     }
//   }, [violationCount, started]);

//   // ===== HANDLE ADMIN MUTE =====
//   useEffect(() => {
//     if (!socket) return;
//     const handleMute = () => { 
//       if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = false);
//       alert("Admin muted your microphone."); 
//     };
//     const handleUnmute = () => { 
//       if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = true);
//       alert("Admin unmuted your microphone."); 
//     };
//     socket.on("mute-audio", handleMute);
//     socket.on("unmute-audio", handleUnmute);
//     return () => { socket.off("mute-audio", handleMute); socket.off("unmute-audio", handleUnmute); };
//   }, [socket]);

//   // ===== HANDLE WEBRTC ANSWER & ICE =====
//   useEffect(() => {
//     const handleAnswer = async ({ answer }) => { 
//       if (pc.current && pc.current.signalingState === "have-local-offer") 
//         await pc.current.setRemoteDescription(new RTCSessionDescription(answer)); 
//     };
//     const handleIce = async ({ candidate }) => { 
//       if (pc.current && pc.current.remoteDescription) 
//         await pc.current.addIceCandidate(new RTCIceCandidate(candidate)); 
//     };
//     socket.on("admin-answer", handleAnswer);
//     socket.on("admin-ice", handleIce);
//     return () => { socket.off("admin-answer", handleAnswer); socket.off("admin-ice", handleIce); };
//   }, [socket]);

//   // ===== START LIVE STREAM =====
//   const startStream = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
//       streamRef.current = stream;
//       videoRef.current.srcObject = stream;

//       pc.current = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
//       stream.getTracks().forEach(track => pc.current.addTrack(track, stream));
//       pc.current.onicecandidate = e => { if (e.candidate) socket.emit("student-ice", { studentId, candidate: e.candidate }); };

//       const offer = await pc.current.createOffer();
//       await pc.current.setLocalDescription(offer);
//       socket.emit("student-offer", { studentId, offer });

//       setStarted(true);
//       if (onStart) onStart();
//       startVoiceDetection(stream);
//       startFrameCapture();
//     } catch (err) { console.error("Webcam Error:", err); }
//   };

//   // ===== STOP STREAM =====
//   const stopStream = () => {
//     if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
//     if (pc.current) pc.current.close();
//     if (audioContextRef.current) audioContextRef.current.close();
//     if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);
//     if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);

//     socket.emit("student-left", { studentId });
//     if (videoRef.current) videoRef.current.srcObject = null;

//     setStarted(false);
//     if (onStop) onStop();
//   };

//   // ===== VOICE DETECTION =====
//   const startVoiceDetection = (stream) => {
//     audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
//     analyserRef.current = audioContextRef.current.createAnalyser();
//     const mic = audioContextRef.current.createMediaStreamSource(stream);
//     mic.connect(analyserRef.current);

//     const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
//     voiceIntervalRef.current = setInterval(() => {
//       analyserRef.current.getByteFrequencyData(dataArray);
//       const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
//       if (volume > 20) {
//         voiceRef.current = true;
//         setViolationCount(prev => prev + 1);

//         socket.emit("ai-violation-alert", {
//           studentId,
//           message: "Voice detected",
//           facesDetected: facesRef.current, // Use Ref
//           phoneDetected: phoneRef.current, // Use Ref
//           phoneCount: phoneRef.current ? 1 : 0,
//           voiceDetected: true
//         });
//       }
//     }, 500);
//   };

//   // ===== FRAME CAPTURE FOR AI DETECTION =====
//   const startFrameCapture = () => {
//     frameIntervalRef.current = setInterval(async () => {
//       if (!videoRef.current || videoRef.current.readyState < 2) return;
//       const canvas = document.createElement("canvas");
//       const width = 320;
//       const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
//       canvas.width = width; canvas.height = height;
//       const ctx = canvas.getContext("2d");
//       ctx.drawImage(videoRef.current, 0, 0, width, height);

//       const imageBase64 = canvas.toDataURL("image/jpeg", 0.6);
//       try {
//         const res = await fetch("http://localhost:5001/detect", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ image: imageBase64 })
//         });
//         const data = await res.json();
        
//         if (data) {
//           // SYNC REFS with AI Results
//           facesRef.current = data.person_count;
//           phoneRef.current = data.phone_detected;

//           if (data.warning) {
//             setViolationCount(prev => prev + 1);
//           }

//           // ALWAYS EMIT to keep Admin Table in sync, even if warning is null
//           socket.emit("ai-violation-alert", {
//             studentId,
//             message: data.warning || "Monitoring active",
//             facesDetected: data.person_count,
//             phoneDetected: data.phone_detected,
//             phoneCount: data.phone_detected ? 1 : 0,
//             voiceDetected: voiceRef.current
//           });
//         }
//       } catch (err) { console.error("AI connection failed"); }
//     }, 1500);
//   };

//   return (
//     <div className="webcam-container">
//       <video ref={videoRef} autoPlay playsInline muted className="video-stream" style={{ width: "100%", borderRadius: "10px", backgroundColor: "#000" }}/>
//       <div className="controls" style={{ marginTop: "10px" }}>
//         {!started 
//           ? (<button onClick={startStream} className="pro-btn">Start Live Proctoring</button>) 
//           : (<button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>)}
//       </div>
//     </div>
//   );
// };

// export default StudentWebcam;
//correct one today
import React, { useRef, useEffect, useState } from "react";

const StudentWebcam = ({ studentId, socket, onStart, onStop, submitted }) => {
  const videoRef = useRef(null);
  const pc = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const voiceIntervalRef = useRef(null);
  const frameIntervalRef = useRef(null);

  // PROFESSIONAL FIX: Using Refs to track real-time values for Socket Emissions
  const facesRef = useRef(1);
  const phoneRef = useRef(false);
  const voiceRef = useRef(false);

  const [started, setStarted] = useState(false);
  const [violationCount, setViolationCount] = useState(0);

  // ✅ ADDED STATE (NEW FEATURE - SHOW AI WARNING TO STUDENT)
  const [aiWarning, setAiWarning] = useState(null);

  // ===== JOIN SOCKET =====
  useEffect(() => {
    if (!studentId) return;
    socket.emit("student-join", { studentId });
    return () => { socket.emit("student-left", { studentId }); };
  }, [studentId, socket]);

  // ===== STOP STREAM IF SUBMITTED =====
  useEffect(() => { if (submitted && started) stopStream(); }, [submitted, started]);

  // ===== TERMINATE EXAM AFTER 3 VIOLATIONS =====
  useEffect(() => {
    if (violationCount >= 3 && started) {
      alert("❌ Exam terminated due to many violations.");
      stopStream();
    }
  }, [violationCount, started]);

  // ===== HANDLE ADMIN MUTE =====
  useEffect(() => {
    if (!socket) return;
    const handleMute = () => { 
      if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = false);
      alert("Admin muted your microphone."); 
    };
    const handleUnmute = () => { 
      if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = true);
      alert("Admin unmuted your microphone."); 
    };
    socket.on("mute-audio", handleMute);
    socket.on("unmute-audio", handleUnmute);
    return () => { socket.off("mute-audio", handleMute); socket.off("unmute-audio", handleUnmute); };
  }, [socket]);

  // ===== HANDLE WEBRTC ANSWER & ICE =====
  useEffect(() => {
    const handleAnswer = async ({ answer }) => { 
      if (pc.current && pc.current.signalingState === "have-local-offer") 
        await pc.current.setRemoteDescription(new RTCSessionDescription(answer)); 
    };
    const handleIce = async ({ candidate }) => { 
      if (pc.current && pc.current.remoteDescription) 
        await pc.current.addIceCandidate(new RTCIceCandidate(candidate)); 
    };
    socket.on("admin-answer", handleAnswer);
    socket.on("admin-ice", handleIce);
    return () => { socket.off("admin-answer", handleAnswer); socket.off("admin-ice", handleIce); };
  }, [socket]);

  // ===== START LIVE STREAM =====
  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: {
  width: { ideal: 640 },
  height: { ideal: 480 },
  aspectRatio: 1.3333
}, audio: true });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      pc.current = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
      stream.getTracks().forEach(track => pc.current.addTrack(track, stream));
      pc.current.onicecandidate = e => { if (e.candidate) socket.emit("student-ice", { studentId, candidate: e.candidate }); };

      const offer = await pc.current.createOffer();
      await pc.current.setLocalDescription(offer);
      socket.emit("student-offer", { studentId, offer });

      setStarted(true);
      if (onStart) onStart();
      startVoiceDetection(stream);
      startFrameCapture();
    } catch (err) { console.error("Webcam Error:", err); }
  };

  // ===== STOP STREAM =====
  const stopStream = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (pc.current) pc.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);

    socket.emit("student-left", { studentId });
    if (videoRef.current) videoRef.current.srcObject = null;

    setStarted(false);
    if (onStop) onStop();
  };

  // ===== VOICE DETECTION =====
  const startVoiceDetection = (stream) => {
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    analyserRef.current = audioContextRef.current.createAnalyser();
    const mic = audioContextRef.current.createMediaStreamSource(stream);
    mic.connect(analyserRef.current);

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    voiceIntervalRef.current = setInterval(() => {
      analyserRef.current.getByteFrequencyData(dataArray);
      const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      if (volume > 20) {
        voiceRef.current = true;
        setViolationCount(prev => prev + 1);

        setAiWarning("Voice detected"); // ✅ ADDED FOR STUDENT DISPLAY

        socket.emit("ai-violation-alert", {
          studentId,
          message: "Voice detected",
          facesDetected: facesRef.current,
          phoneDetected: phoneRef.current,
          phoneCount: phoneRef.current ? 1 : 0,
          voiceDetected: true
        });
      }
    }, 500);
  };

  // ===== FRAME CAPTURE FOR AI DETECTION =====
  const startFrameCapture = () => {
    frameIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      const canvas = document.createElement("canvas");
      const width = 320;
      const height = (videoRef.current.videoHeight / videoRef.current.videoWidth) * width;
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, width, height);

      const imageBase64 = canvas.toDataURL("image/jpeg", 0.6);
      try {
        const res = await fetch("http://localhost:5001/detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: imageBase64 })
        });
        const data = await res.json();
        
        if (data) {
          facesRef.current = data.person_count;
          phoneRef.current = data.phone_detected;

          // ✅ ADDED FOR STUDENT DISPLAY
          setAiWarning(data.warning);

          if (
  data.warning === "Mobile phone detected" ||
  data.warning === "Multiple faces detected" ||
  data.warning === "CRITICAL: Multiple faces & Phone"
) {
  setViolationCount(prev => prev + 1);
}

          socket.emit("ai-violation-alert", {
            studentId,
            message: data.warning || "Monitoring active",
            facesDetected: data.person_count,
            phoneDetected: data.phone_detected,
            phoneCount: data.phone_detected ? 1 : 0,
            voiceDetected: voiceRef.current
          });
        }
      } catch (err) { console.error("AI connection failed"); }
    }, 1500);
  };

  return (
    <div
  className="webcam-container"
  style={{
    position: "relative",
    width: "100%",
    maxWidth: "720px",
    margin: "0 auto"
  }}
>
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="video-stream"
       style={{
  width: "100%",
  height: "auto",
  objectFit: "cover",
  borderRadius: "10px",
  // backgroundColor: "#000"
}}
      />

      {/* ✅ ADDED WARNING DISPLAY (NEW FEATURE) */}
      {aiWarning && (
        <div style={{
          position: "absolute",
          top: "15px",
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "#ff3b3b",
          color: "#fff",
          padding: "10px 20px",
          borderRadius: "8px",
          fontWeight: "bold",
          zIndex: 1000
        }}>
          {aiWarning}
        </div>
      )}

      <div className="controls" style={{ marginTop: "10px" }}>
        {!started 
          ? (<button onClick={startStream} className="pro-btn">Start Live Proctoring</button>) 
          : (<button onClick={stopStream} className="pro-btn stop">Stop Webcam</button>)}
      </div>
    </div>
  );
};

export default StudentWebcam;
// correct adding admin 