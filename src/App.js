import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8083/leaves";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  /* ================= STYLES ================= */
  const card = {
    background: "#fff",
    padding: 20,
    marginTop: 15,
    borderRadius: 10,
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
  };

  const input = {
    width: "100%",
    padding: 10,
    margin: "8px 0",
    border: "1px solid #ccc",
    borderRadius: 5
  };

  const btn = {
    padding: "8px 12px",
    margin: "5px",
    border: "none",
    borderRadius: 5,
    color: "#fff",
    cursor: "pointer"
  };

  const approveBtn = { ...btn, background: "green" };
  const rejectBtn = { ...btn, background: "red" };
  const deleteBtn = { ...btn, background: "black" };

  /* ================= LOGIN ================= */
  const Login = () => {
    const [role, setRole] = useState("EMP");
    const [form, setForm] = useState({
      name: "",
      department: "",
      password: ""
    });

    const login = () => {
      // ✅ VALIDATION (ONLY ON SUBMIT)
      if (!/^[A-Za-z ]+$/.test(form.name)) {
        return alert("Name must contain only letters (Mukesh)");
      }

      if (!form.department || form.department.length < 2) {
        return alert("Enter valid department");
      }

      if (!form.password || form.password.length < 5) {
        return alert("Password must be at least 5 characters");
      }

      const data = { ...form, role };
      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));
    };

    return (
      <div style={{ padding: 20 }}>
        <div style={card}>
          <h2>Login</h2>

          <select style={input} onChange={(e) => setRole(e.target.value)}>
            <option value="EMP">Employee</option>
            <option value="HR">HR</option>
          </select>

          <input
            style={input}
            placeholder="Name"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            style={input}
            placeholder="Department"
            onChange={(e) =>
              setForm({ ...form, department: e.target.value })
            }
          />

          <input
            style={input}
            type="password"
            placeholder="Password"
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <button style={{ ...btn, background: "blue" }} onClick={login}>
            Login
          </button>
        </div>
      </div>
    );
  };

  /* ================= DASHBOARD ================= */
  const Dashboard = ({ user }) => {
    const [leaves, setLeaves] = useState([]);
    const [form, setForm] = useState({
      rollNo: "",
      leaveType: "SICK",
      fromDate: "",
      toDate: "",
      reason: "",
      proof: null
    });

    useEffect(() => {
      fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
      try {
        const res = await axios.get(API);
        setLeaves(res.data);
      } catch {
        alert("Error loading leaves");
      }
    };

    /* ================= APPLY LEAVE ================= */
    const applyLeave = async () => {
      // ✅ VALIDATION (ONLY ON SUBMIT)

      if (!/^[0-9]+$/.test(form.rollNo)) {
        return alert("Roll No must be numeric (75)");
      }

      if (!form.fromDate || !form.toDate || !form.reason) {
        return alert("Fill all required fields");
      }

      const data = new FormData();
      data.append("name", user.name);
      data.append("department", user.department);
      data.append("rollNo", form.rollNo);
      data.append("leaveType", form.leaveType);
      data.append("fromDate", form.fromDate);
      data.append("toDate", form.toDate);
      data.append("reason", form.reason);

      if (form.proof) data.append("proof", form.proof);

      await axios.post(API, data);
      alert("Leave Applied Successfully");

      fetchLeaves();
    };

    /* ================= HR ACTIONS ================= */
    const approve = async (id) => {
      await axios.put(`${API}/${id}/approve`);
      fetchLeaves();
    };

    const reject = async (id) => {
      await axios.put(`${API}/${id}/reject`);
      fetchLeaves();
    };

    const deleteLeave = async (id) => {
      if (!window.confirm("Delete this leave?")) return;

      await axios.delete(`${API}/${id}`);
      fetchLeaves();
    };

    const myLeaves = leaves.filter(l => l.name === user.name);

    return (
      <div style={{ padding: 20 }}>

        {/* ================= EMPLOYEE ================= */}
        {user.role === "EMP" && (
          <>
            <div style={card}>
              <h3>Apply Leave</h3>

              <input
                style={input}
                placeholder="Roll No"
                onChange={(e) =>
                  setForm({ ...form, rollNo: e.target.value })
                }
              />

              <select
                style={input}
                onChange={(e) =>
                  setForm({ ...form, leaveType: e.target.value })
                }
              >
                <option>SICK</option>
                <option>CASUAL</option>
                <option>OD</option>
              </select>

              <input
                type="date"
                style={input}
                onChange={(e) =>
                  setForm({ ...form, fromDate: e.target.value })
                }
              />

              <input
                type="date"
                style={input}
                onChange={(e) =>
                  setForm({ ...form, toDate: e.target.value })
                }
              />

              <textarea
                style={input}
                placeholder="Reason"
                onChange={(e) =>
                  setForm({ ...form, reason: e.target.value })
                }
              />

              <input
                type="file"
                style={input}
                onChange={(e) =>
                  setForm({ ...form, proof: e.target.files[0] })
                }
              />

              <button style={{ ...btn, background: "green" }} onClick={applyLeave}>
                Apply Leave
              </button>
            </div>

            <div style={card}>
              <h3>My Leaves</h3>

              {myLeaves.map((l) => (
                <div key={l.id}>
                  {l.leaveType} | {l.fromDate} → {l.toDate} |{" "}
                  {l.status || "PENDING"}
                </div>
              ))}
            </div>
          </>
        )}

        {/* ================= HR ================= */}
        {user.role === "HR" && (
          <div style={card}>
            <h3>All Leave Requests</h3>

            {leaves.map((l) => (
              <div key={l.id} style={{ marginBottom: 15 }}>
                <b>{l.name}</b> ({l.department})<br />
                {l.leaveType} | {l.fromDate} → {l.toDate}<br />
                Status: {l.status || "PENDING"}

                <div>
                  <button style={approveBtn} onClick={() => approve(l.id)}>
                    Approve
                  </button>

                  <button style={rejectBtn} onClick={() => reject(l.id)}>
                    Reject
                  </button>

                  {(l.status === "PENDING" || !l.status) && (
                    <button style={deleteBtn} onClick={() => deleteLeave(l.id)}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    );
  };

  if (!user) return <Login />;

  return (
    <div>
      <div style={{ padding: 10 }}>
        <button onClick={() => window.location.reload()}>
          Dashboard
        </button>

        <button
          style={{ float: "right" }}
          onClick={() => {
            setUser(null);
            localStorage.removeItem("user");
          }}
        >
          Logout
        </button>
      </div>

      <Dashboard user={user} />
    </div>
  );
}

export default App;