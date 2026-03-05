import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";
import API from "../../api/axios.js"; // your axios instance

const Result = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { testId } = location.state || {}; // testId passed from AttemptTest
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        // Replace with your backend API to get result for a test
        const res = await API.get(`/student/result/${testId}`);
        setResult(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to fetch result");
      } finally {
        setLoading(false);
      }
    };

    if (testId) fetchResult();
    else setLoading(false);
  }, [testId]);

  if (loading) return <p>Loading...</p>;

  if (!result)
    return (
      <div>
        <Navbar />
        <p>No result found for this test.</p>
      </div>
    );

  return (
    <div>
      <Navbar />
      <div style={{ padding: "50px", maxWidth: "600px", margin: "auto" }}>
        <h2>Test Result: {result.testTitle}</h2>
        <p>Student: {result.studentName}</p>
        <p>Score: {result.score} / {result.totalMarks}</p>
        <p>Time Taken: {result.timeTaken} mins</p>

        <h3>Answers:</h3>
        <ul>
          {result.answers.map((ans, index) => (
            <li key={index}>
              <strong>Q{index + 1}:</strong> {ans.question}<br />
              <strong>Your Answer:</strong> {ans.answer}<br />
              <strong>Correct Answer:</strong> {ans.correctAnswer}
            </li>
          ))}
        </ul>

        <button onClick={() => navigate("/student")}>Back to Dashboard</button>
      </div>
    </div>
  );
};

export default Result;
