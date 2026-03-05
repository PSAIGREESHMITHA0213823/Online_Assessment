import React from "react";
import { useLocation, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";
import StudentWebcam from "../../components/StudentWebcam"; // <-- import webcam

const AttemptTest = () => {
  const location = useLocation();
  const { title, type } = location.state || {};
  const { id } = useParams(); // get test ID from URL params

  // Create a unique roomId for this test/student
  const roomId = `test-${id}`;

  return (
    <div>
      <Navbar />
      <div style={{ padding: "50px" }}>
        <h2>Attempt Test: {title}</h2>
        <p>Type: {type}</p>

        {/* Student Webcam Live Feed */}
        <div style={{ marginTop: "30px", marginBottom: "30px" }}>
          <StudentWebcam roomId={roomId} />
        </div>

        {/* Placeholder for test content */}
        <p>
          Here student can write answers / submit code / MCQs (to be implemented)
        </p>
      </div>
    </div>
  );
};

export default AttemptTest;
