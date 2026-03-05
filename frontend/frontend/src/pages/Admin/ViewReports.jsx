import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import API from "../../api/axios";

const ViewReports = () => {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await API.get("/reports");
        setReports(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchReports();
  }, []);

  return (
    <div>
      <Navbar />
      <div style={{ padding: "30px" }}>
        <h2>Test Reports</h2>
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Test Title</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.studentName}</td>
                <td>{r.testTitle}</td>
                <td>{r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewReports;
