import React, { useState } from "react";
import "./CreateCoding.css"; // High-fidelity stylesheet

const CreateCoding = () => {
  const [testId, setTestId] = useState("");
  const [problem, setProblem] = useState("");
  const [language, setLanguage] = useState("javascript");

  const handleSave = (e) => {
    e.preventDefault();
    const tests = JSON.parse(localStorage.getItem("tests")) || [];

    const updatedTests = tests.map((test) => {
      if (test.id == testId) {
        return {
          ...test,
          questions: [
            ...test.questions,
            { id: Date.now(), problem, language, type: "coding" }
          ]
        };
      }
      return test;
    });

    localStorage.setItem("tests", JSON.stringify(updatedTests));
    alert("Coding logic committed to module.");
    setProblem("");
  };

  return (
    <main className="coding-editor-wrapper">
      <header className="module-header">
        <h1>Create Coding Logic</h1>
        <p>Define algorithmic challenges and runtime specifications.</p>
      </header>

      <section className="editor-surface">
        <form className="coding-form" onSubmit={handleSave}>
          <div className="input-group">
            <label>Target Test ID</label>
            <input
              type="text"
              placeholder="e.g. 1042"
              value={testId}
              onChange={(e) => setTestId(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Runtime Environment</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="javascript">Node.js (JavaScript)</option>
              <option value="python">Python 3.x</option>
              <option value="java">OpenJDK (Java)</option>
            </select>
          </div>

          <div className="input-group full-width">
            <label>Problem Specification</label>
            <textarea
              className="code-textarea"
              placeholder="Enter algorithmic requirements and constraints..."
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              required
            />
          </div>

          <div className="action-footer">
            <button type="submit" className="primary-fab">
              Commit Question
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default CreateCoding;
