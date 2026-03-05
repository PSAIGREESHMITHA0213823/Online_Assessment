import React, { useState } from "react";
import Navbar from "../../components/Navbar";
import API from "../../api/axios";

const CreateGroup = () => {
  const [groupName, setGroupName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/groups/create", { groupName });
      alert(`Group "${groupName}" created successfully!`);
      setGroupName("");
    } catch (err) {
      alert(err.response?.data || "Failed to create group");
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: "30px" }}>
        <h2>Create Group</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Group Name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
          />
          <br /><br />
          <button type="submit">Create Group</button>
        </form>
      </div>
    </div>
  );
};

export default CreateGroup;
