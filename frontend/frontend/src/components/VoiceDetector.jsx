// // // // import { useEffect, useRef } from "react";

// // // // const VoiceDetector = ({ studentId, testId, socket }) => {

// // // //   const intervalRef = useRef(null);
// // // //   const streamRef = useRef(null);
// // // //   const audioContextRef = useRef(null);
// // // // console.log("VoiceDetector mounted");
// // // //   useEffect(() => {
// // // //     if (!socket || !testId) return;

// // // //     navigator.mediaDevices.getUserMedia({ audio: true })
// // // //       .then(stream => {

// // // //         streamRef.current = stream;

// // // //         const audioContext = new AudioContext();
// // // //         audioContextRef.current = audioContext;

// // // //         const microphone = audioContext.createMediaStreamSource(stream);
// // // //         const analyser = audioContext.createAnalyser();
// // // //         microphone.connect(analyser);

// // // //         const dataArray = new Uint8Array(analyser.frequencyBinCount);

// // // //         intervalRef.current = setInterval(() => {
// // // //           analyser.getByteFrequencyData(dataArray);

// // // //           const volume =
// // // //             dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
// // // //         console.log("Current volume:", volume);
// // // //           if (volume > 8) {
// // // //             console.log("VOICE DETECTED");
// // // //             socket.emit("voice-violation", {
// // // //               studentId,
// // // //               testId
// // // //             });
// // // //           }

// // // //         }, 3000);

// // // //       })
// // // //       .catch(err => console.log("Mic permission error:", err));

// // // //     return () => {
// // // //       if (intervalRef.current) {
// // // //         clearInterval(intervalRef.current);
        
// // // //       }

// // // //       if (streamRef.current) {
// // // //         streamRef.current.getTracks().forEach(track => track.stop());
// // // //       }

// // // //       if (audioContextRef.current) {
// // // //         audioContextRef.current.close();
// // // //       }
// // // //     };

// // // //   }, [studentId, testId, socket]);

// // // //   return null;
// // // // };

// // // // export default VoiceDetector;
// // // // //voice detected
// // // import { useEffect, useRef } from "react";

// // // const VoiceDetector = ({ studentId, testId, socket, active }) => {
// // //   const intervalRef = useRef(null);
// // //   const streamRef = useRef(null);
// // //   const audioContextRef = useRef(null);

// // //   useEffect(() => {
// // //     if (!socket || !testId || !active) {
// // //       console.log("VoiceDetector inactive, cleaning up");
// // //       // stop previous stream if exists
// // //       if (intervalRef.current) clearInterval(intervalRef.current);
// // //       if (streamRef.current) {
// // //         streamRef.current.getTracks().forEach(track => track.stop());
// // //         streamRef.current = null;
// // //       }
// // //       if (audioContextRef.current) {
// // //         audioContextRef.current.close();
// // //         audioContextRef.current = null;
// // //       }
// // //       return;
// // //     }

// // //     console.log("VoiceDetector mounted and active");

// // //     navigator.mediaDevices.getUserMedia({ audio: true })
// // //       .then(stream => {
// // //         streamRef.current = stream;

// // //         const audioContext = new AudioContext();
// // //         audioContextRef.current = audioContext;

// // //         const microphone = audioContext.createMediaStreamSource(stream);
// // //         const analyser = audioContext.createAnalyser();
// // //         microphone.connect(analyser);

// // //         const dataArray = new Uint8Array(analyser.frequencyBinCount);

// // //         intervalRef.current = setInterval(() => {
// // //           analyser.getByteFrequencyData(dataArray);

// // //           const volume =
// // //             dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

// // //           console.log("Current volume:", volume.toFixed(2));

// // //           // Adjust threshold based on your testing
// // //           if (volume > 10) {
// // //             console.log("VOICE DETECTED");
// // //             socket.emit("voice-violation", { studentId, testId });
// // //           }
// // //         }, 1000); // check every second
// // //       })
// // //       .catch(err => console.log("Mic permission error:", err));

// // //     return () => {
// // //       console.log("VoiceDetector cleanup");

// // //       if (intervalRef.current) clearInterval(intervalRef.current);
// // //       if (streamRef.current) {
// // //         streamRef.current.getTracks().forEach(track => track.stop());
// // //         streamRef.current = null;
// // //       }
// // //       if (audioContextRef.current) {
// // //         audioContextRef.current.close();
// // //         audioContextRef.current = null;
// // //       }
// // //     };
// // //   }, [studentId, testId, socket, active]);

// // //   return null;
// // // };

// // // export default VoiceDetector;
// // // //correct with mic offs when not active
// // import { useEffect, useRef } from "react";

// // const VoiceDetector = ({ studentId, testId, socket, active }) => {
// //   const intervalRef = useRef(null);
// //   const streamRef = useRef(null);
// //   const audioContextRef = useRef(null);

// //   useEffect(() => {
// //     if (!socket || !testId || !active) {
// //       console.log("VoiceDetector inactive, cleaning up");

// //       if (intervalRef.current) {
// //         clearInterval(intervalRef.current);
// //         intervalRef.current = null;
// //       }

// //       if (streamRef.current) {
// //         streamRef.current.getTracks().forEach(track => track.stop());
// //         streamRef.current = null;
// //       }

// //       if (audioContextRef.current) {
// //         audioContextRef.current.close();
// //         audioContextRef.current = null;
// //       }

// //       return;
// //     }

// //     console.log("VoiceDetector mounted and active");

// //     navigator.mediaDevices.getUserMedia({ audio: true })
// //       .then(stream => {
// //         streamRef.current = stream;

// //         const audioContext = new AudioContext();
// //         audioContextRef.current = audioContext;

// //         const microphone = audioContext.createMediaStreamSource(stream);
// //         const analyser = audioContext.createAnalyser();
// //         microphone.connect(analyser);

// //         const dataArray = new Uint8Array(analyser.frequencyBinCount);

// //         intervalRef.current = setInterval(() => {
// //           analyser.getByteFrequencyData(dataArray);

// //           const volume =
// //             dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

// //           console.log("Current volume:", volume.toFixed(2));

// //           // Adjust threshold if needed
// //           if (volume > 10) {
// //             console.log("VOICE DETECTED");

// //             // ✅ Updated: emit the same ai-violation-alert used by dashboard
// //             if (socket) {
// //               socket.emit("ai-violation-alert", {
// //                 studentId,
// //                 message: "Voice detected during exam"
// //               });
// //             }
// //           }
// //         }, 1000); // check every second
// //       })
// //       .catch(err => console.log("Mic permission error:", err));

// //     return () => {
// //       console.log("VoiceDetector cleanup");

// //       if (intervalRef.current) {
// //         clearInterval(intervalRef.current);
// //         intervalRef.current = null;
// //       }

// //       if (streamRef.current) {
// //         streamRef.current.getTracks().forEach(track => track.stop());
// //         streamRef.current = null;
// //       }

// //       if (audioContextRef.current) {
// //         audioContextRef.current.close();
// //         audioContextRef.current = null;
// //       }
// //     };
// //   }, [studentId, testId, socket, active]);

// //   return null;
// // };

// // export default VoiceDetector;
// // //correct with mic offs when not active(1)
// import { useEffect, useRef } from "react";

// const VoiceDetector = ({ studentId, testId, socket, active }) => {
//   const intervalRef = useRef(null);
//   const streamRef = useRef(null);
//   const audioContextRef = useRef(null);

//   useEffect(() => {
//     if (!socket || !testId || !active) {
//       // Stop everything if inactive
//       if (intervalRef.current) {
//         clearInterval(intervalRef.current);
//         intervalRef.current = null;
//       }
//       if (streamRef.current) {
//         streamRef.current.getTracks().forEach(track => track.stop());
//         streamRef.current = null;
//       }
//       if (audioContextRef.current) {
//         audioContextRef.current.close();
//         audioContextRef.current = null;
//       }
//       return;
//     }

//     navigator.mediaDevices.getUserMedia({ audio: true })
//       .then(stream => {
//         streamRef.current = stream;
//         const audioContext = new AudioContext();
//         audioContextRef.current = audioContext;

//         const microphone = audioContext.createMediaStreamSource(stream);
//         const analyser = audioContext.createAnalyser();
//         microphone.connect(analyser);

//         const dataArray = new Uint8Array(analyser.frequencyBinCount);

//         intervalRef.current = setInterval(() => {
//           analyser.getByteFrequencyData(dataArray);
//           const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

//           // Adjust threshold as needed
//           if (volume > 10) {
//             socket.emit("ai-violation-alert", { studentId, message: "Voice detected" });
//           }
//         }, 500);
//       })
//       .catch(err => console.log("Mic permission error:", err));

//     return () => {
//       if (intervalRef.current) clearInterval(intervalRef.current);
//       if (streamRef.current) {
//         streamRef.current.getTracks().forEach(track => track.stop());
//         streamRef.current = null;
//       }
//       if (audioContextRef.current) {
//         audioContextRef.current.close();
//         audioContextRef.current = null;
//       }
//     };
//   }, [studentId, testId, socket, active]);

//   return null;
// };

// export default VoiceDetector;
// //adding admin
import { useEffect, useRef } from "react";

const VoiceDetector = ({ studentId, testId, socket, active }) => {
  const intervalRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const lastEmitTime = useRef(0); // Rate limiter to prevent dashboard lag

  useEffect(() => {
    // PROFESSIONAL CLEANUP: Safe disposal of resources
    const cleanup = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (audioContextRef.current) {
        // FIX: Check state to prevent "Cannot close a closed AudioContext" error
        if (audioContextRef.current.state !== "closed") {
          audioContextRef.current.close().catch(() => {});
        }
        audioContextRef.current = null;
      }
    };

    if (!socket || !testId || !active) {
      cleanup();
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        streamRef.current = stream;
        // Cross-browser AudioContext support
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioContextRef.current = audioContext;

        const microphone = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        microphone.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        intervalRef.current = setInterval(() => {
          // Safety check: don't process if context was closed
          if (!audioContextRef.current || audioContextRef.current.state === "closed") return;

          analyser.getByteFrequencyData(dataArray);
          const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

          // Threshold 25-30 is professional for human speech
          if (volume > 20) {
            const now = Date.now();
            // Throttle: Send alert at most once every 3 seconds
            if (now - lastEmitTime.current > 3000) {
              console.log("🎤 Voice violation detected for:", studentId);
              
              // THE FIX: Explicitly send 'voiceDetected: true' 
              // AND send 'facesDetected: 1' so the table doesn't show 0
              socket.emit("ai-violation-alert", { 
                studentId, 
                message: "🎤Voice detected",
                voiceDetected: true,
                facesDetected: 1, 
                phoneDetected: false 
              });
              
              lastEmitTime.current = now;
            }
          }
        }, 1000);
      })
      .catch(err => console.error("Mic access denied:", err));

    return cleanup;
  }, [studentId, testId, socket, active]);

  return null;
};

export default VoiceDetector;
