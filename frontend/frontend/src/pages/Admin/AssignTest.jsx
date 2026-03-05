// import React, { useEffect, useState } from "react";
// import API from "../../api/axios.js";
// import "./AssignTest.css"; 

// const AssignTest = () => {
//   const [tests, setTests] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [selectedTest, setSelectedTest] = useState("");
//   const [selectedStudents, setSelectedStudents] = useState([]);

//   // Hardcoded realistic students
//   const demoStudents = [
//     { id: 1, name: "student1", email: "student1@example.com" },
//     { id: 2, name: "student2", email: "student2@example.com" },
//     { id: 3, name: "student3", email: "student3@example.com" },
//     { id: 4, name: "student4", email: "student4@example.com" },
//     { id: 5, name: "student5", email: "student5@example.com" },
//     { id: 6, name: "student6", email: "student6@example.com" },
//     { id: 7, name: "student7", email: "student7@example.com" },
//     { id: 8, name: "student8", email: "student8@example.com" },
//     { id: 9, name: "student9", email: "student9@example.com" },
//   ];

//   useEffect(() => {
//     const initModule = async () => {
//       // 1. Sync Tests from Local Repository
//       const storedTests = JSON.parse(localStorage.getItem("tests")) || [];
//       setTests(storedTests);

//       // 2. Fetch Live Student Roster
//       try {
//         const token = localStorage.getItem("token");
//         if (!token) {
//           console.warn("Authentication Token Missing. Using demo students.");
//           setStudents(demoStudents);
//           // Initially no student selected
//           setSelectedStudents([]);
//           return;
//         }

//         const res = await API.get("/admin/students");
//         const foundStudents = res.data.filter((s) =>
//           demoStudents.some((d) => d.email === s.email)
//         );

//         if (foundStudents.length > 0) {
//           setStudents(foundStudents);
//           setSelectedStudents([]); // initially unticked
//         } else {
//           setStudents(demoStudents);
//           setSelectedStudents([]); // initially unticked
//         }
//       } catch (err) {
//         console.error("Roster Sync Failure:", err.response?.data || err.message);
//         setStudents(demoStudents);
//         setSelectedStudents([]); // initially unticked
//       }
//     };

//     initModule();
//   }, []);

//   // Toggle selection when checkbox clicked
//   const handleStudentSelect = (id) => {
//     setSelectedStudents((prev) =>
//       prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
//     );
//   };

//   const handleAssign = async () => {
//     if (!selectedTest) return alert("Select an Assessment Module.");
//     if (selectedStudents.length === 0) return alert("Select at least one student.");

//     try {
//       const token = localStorage.getItem("token");

//       const response = await API.post(
//         "/admin/assign-test",
//         { 
//           testId: Number(selectedTest), 
//           studentIds: selectedStudents 
//         },
//         { headers: { Authorization: token } }
//       );

//       if (response.data.status === "success") {
//         alert("Deployment Successful. Database synchronized.");
//       }
//     } catch (err) {
//       console.error("Deployment Rejection:", err.response?.data);
//       alert(`System Error: ${err.response?.data?.error || "Network Handshake Failed"}`);
//     }
//   };

//   return (
//     <main className="assign-test-wrapper">
//       <header className="module-header">
//         <h1>Assign Assessment</h1>
//         <p>Provision testing protocols to authorized student accounts.</p>
//       </header>

//       <section className="selection-surface">
//         <div className="form-group">
//           <label>Target Assessment</label>
//           <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)}>
//             <option value="">-- Select Deployment --</option>
//             {tests.map((t) => (
//               <option key={t.id} value={t.id}>{t.title} ({t.type})</option>
//             ))}
//           </select>
//         </div>

//         <div className="student-roster">
//           <h4>Authorized Roster</h4>
//           {students.length === 0 ? (
//             <p className="empty-state">No student records found.</p>
//           ) : (
//             <div className="roster-list">
//               {students.map((s) => (
//                 <label key={s.id} className={`roster-item ${selectedStudents.includes(s.id) ? 'active' : ''}`}>
//                   <input
//                     type="checkbox"
//                     checked={selectedStudents.includes(s.id)}
//                     onChange={() => handleStudentSelect(s.id)}
//                   />
//                   <div className="student-info">
//                     <span className="student-name">{s.name}</span>
//                     <span className="student-email">{s.email}</span>
//                   </div>
//                 </label>
//               ))}
//             </div>
//           )}
//         </div>

//         <div className="action-footer">
//           <button className="primary-fab" onClick={handleAssign}>Deploy Assignment</button>
//         </div>
//       </section>
//     </main>
//   );
// };

// export default AssignTest;
//worked 
import React, { useEffect, useState } from "react";
import API from "../../api/axios.js";
import "./AssignTest.css";

const AssignTest = () => {
  const [tests, setTests] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedTest, setSelectedTest] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Demo fallback students
  const demoStudents = [
    { id: 1, name: "student1", email: "student1@example.com" },
    { id: 2, name: "student2", email: "student2@example.com" },
    { id: 3, name: "student3", email: "student3@example.com" },
    { id: 4, name: "student4", email: "student4@example.com" },
    { id: 5, name: "student5", email: "student5@example.com" },
    { id: 6, name: "student6", email: "student6@example.com" },
    { id: 7, name: "student7", email: "student7@example.com" },
    { id: 8, name: "student8", email: "student8@example.com" },
    { id: 9, name: "student9", email: "student9@example.com" },
  ];

  // Init module: fetch tests + students
  useEffect(() => {
    const initModule = async () => {
      // 1️⃣ Load tests from localStorage
      const storedTests = JSON.parse(localStorage.getItem("tests")) || [];
      if (storedTests.length === 0) {
        console.warn("No tests found. Adding demo test.");
        setTests([{ id: 101, title: "Demo Test", type: "MCQ" }]);
      } else {
        setTests(storedTests);
      }

      // 2️⃣ Load students from API or fallback
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Token missing, using demo students");

        const res = await API.get("/admin/students", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const fetchedStudents = res.data;
        if (!Array.isArray(fetchedStudents) || fetchedStudents.length === 0) {
          console.warn("No students returned, using demo list.");
          setStudents(demoStudents);
        } else {
          setStudents(fetchedStudents);
        }
      } catch (err) {
        console.warn("Failed to fetch students:", err.message || err);
        setStudents(demoStudents);
      }
      setSelectedStudents([]); // ensure no pre-selection
    };

    initModule();
  }, []);

  // Toggle student selection
  const handleStudentSelect = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Assign test to students
  const handleAssign = async () => {
    if (!selectedTest) return alert("Please select a test.");
    if (selectedStudents.length === 0) return alert("Select at least one student.");

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token missing");

      const res = await API.post(
        "/admin/assign-test",
        {
          testId: Number(selectedTest),
          studentIds: selectedStudents,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.status === "success") {
        alert("✅ Assignment deployed successfully!");
        console.log("Deployment response:", res.data);
      } else {
        alert("❌ Deployment failed: " + (res.data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Deployment error:", err.response?.data || err.message);
      alert("System error: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <main className="assign-test-wrapper">
      <header className="module-header">
        <h1>Assign Assessment</h1>
        <p>Provision testing protocols to authorized student accounts.</p>
      </header>

      <section className="selection-surface">
        {/* Test Selector */}
        <div className="form-group">
          <label>Target Assessment</label>
          <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)}>
            <option value="">-- Select Deployment --</option>
            {tests.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.type})
              </option>
            ))}
          </select>
        </div>

        {/* Student List */}
        <div className="student-roster">
          <h4>Authorized Roster</h4>
          {students.length === 0 ? (
            <p className="empty-state">No student records found.</p>
          ) : (
            <div className="roster-list">
              {students.map((s) => (
                <label
                  key={s.id}
                  className={`roster-item ${selectedStudents.includes(s.id) ? "active" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(s.id)}
                    onChange={() => handleStudentSelect(s.id)}
                  />
                  <div className="student-info">
                    <span className="student-name">{s.name}</span>
                    <span className="student-email">{s.email}</span>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Assign Button */}
        <div className="action-footer">
          <button className="primary-fab" onClick={handleAssign}>
            Deploy Assignment
          </button>
        </div>
      </section>
    </main>
  );
};

export default AssignTest;