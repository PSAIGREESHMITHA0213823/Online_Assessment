import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateTest.css"; // High-fidelity stylesheet

const CreateTest = () => {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("mcq");
  const navigate = useNavigate();

  const handleCreate = (e) => {
    e.preventDefault();

    const newTest = {
      id: Date.now(),
      title,
      type,
      questions: []
    };

    const existingTests = JSON.parse(localStorage.getItem("tests")) || [];
    localStorage.setItem("tests", JSON.stringify([...existingTests, newTest]));

    // L9 UX: Smooth transition to specialized authoring surface
    if (type === "mcq") navigate("/admin/create-test/mcq");
    else if (type === "descriptive") navigate("/admin/create-test/descriptive");
    else navigate("/admin/create-test/coding");
  };

  return (
    <main className="module-generator-wrapper">
      <header className="module-header">
        <h1>Initiate Assessment</h1>
        <p>Define the metadata for your new evaluation protocol.</p>
      </header>

      <section className="generator-surface">
        <form className="generator-form" onSubmit={handleCreate}>
          <div className="input-group">
            <label>Assessment Title</label>
            <input
              type="text"
              placeholder="e.g. Q3 Software Engineering Principles"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Evaluation Modality</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="mcq">Objective (MCQ)</option>
              <option value="descriptive">Qualitative (Descriptive)</option>
              <option value="coding">Algorithmic (Coding)</option>
            </select>
          </div>

          <div className="action-footer">
            <button type="submit" className="primary-fab">
              Continue to Authoring
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default CreateTest;
