import React, { useState } from "react";
import "./CreateDescriptive.css"; // High-fidelity stylesheet

const CreateDescriptive = () => {
  const [testId, setTestId] = useState("");
  const [question, setQuestion] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    const tests = JSON.parse(localStorage.getItem("tests")) || [];

    const updatedTests = tests.map((test) => {
      if (test.id == testId) {
        return {
          ...test,
          questions: [
            ...test.questions,
            { id: Date.now(), question, type: "descriptive" }
          ]
        };
      }
      return test;
    });

    localStorage.setItem("tests", JSON.stringify(updatedTests));
    alert("Descriptive protocol committed successfully.");
    setQuestion("");
  };

  return (
    <main className="descriptive-authoring-wrapper">
      <header className="module-header">
        <h1>Create Descriptive Module</h1>
        <p>Define open-ended assessment criteria and textual prompts.</p>
      </header>

      <section className="authoring-surface">
        <form className="descriptive-form" onSubmit={handleSave}>
          <div className="input-group">
            <label>Target Test ID</label>
            <input
              type="text"
              placeholder="e.g. 2045"
              value={testId}
              onChange={(e) => setTestId(e.target.value)}
              required
            />
          </div>

          <div className="input-group full-width">
            <label>Question Prompt</label>
            <textarea
              placeholder="Draft your open-ended question here..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </div>

          <div className="action-footer">
            <button type="submit" className="primary-fab">
              Commit Descriptive
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default CreateDescriptive;
