import React, { useState } from "react";
import "./CreateMCQ.css"; // High-fidelity stylesheet

const CreateMCQ = () => {
  const [testId, setTestId] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState({ a: "", b: "", c: "", d: "" });
  const [answer, setAnswer] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    const tests = JSON.parse(localStorage.getItem("tests")) || [];

    const updatedTests = tests.map((test) => {
      if (test.id == testId) {
        return {
          ...test,
          questions: [
            ...test.questions,
            { id: Date.now(), question, options, answer, type: "mcq" }
          ]
        };
      }
      return test;
    });

    localStorage.setItem("tests", JSON.stringify(updatedTests));
    alert("Objective protocol saved to module.");
    setQuestion("");
    setOptions({ a: "", b: "", c: "", d: "" });
    setAnswer("");
  };

  return (
    <main className="mcq-authoring-wrapper">
      <header className="module-header">
        <h1>Create Objective Question</h1>
        <p>Define multiple-choice parameters and validation keys.</p>
      </header>

      <section className="authoring-surface">
        <form className="mcq-form" onSubmit={handleSave}>
          <div className="input-group">
            <label>Target Test ID</label>
            <input
              type="text"
              placeholder="e.g. 3021"
              value={testId}
              onChange={(e) => setTestId(e.target.value)}
              required
            />
          </div>

          <div className="input-group full-width">
            <label>Question Prompt</label>
            <textarea
              placeholder="Describe the problem statement..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </div>

          <div className="options-grid">
            <div className="input-group">
              <label>Option A</label>
              <input
                placeholder="Required"
                value={options.a}
                onChange={(e) => setOptions({ ...options, a: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label>Option B</label>
              <input
                placeholder="Required"
                value={options.b}
                onChange={(e) => setOptions({ ...options, b: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label>Option C</label>
              <input
                placeholder="Optional"
                value={options.c}
                onChange={(e) => setOptions({ ...options, c: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label>Option D</label>
              <input
                placeholder="Optional"
                value={options.d}
                onChange={(e) => setOptions({ ...options, d: e.target.value })}
              />
            </div>
          </div>

          <div className="input-group answer-key">
            <label>Correct Answer Key (A/B/C/D)</label>
            <input
              maxLength="1"
              placeholder="e.g. A"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.toLowerCase())}
              required
            />
          </div>

          <div className="action-footer">
            <button type="submit" className="primary-fab">
              Commit MCQ
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default CreateMCQ;
