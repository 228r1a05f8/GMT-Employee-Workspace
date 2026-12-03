
import React, { useState } from "react";
import "../styles/attendance.css";

function Attendance() {
  const [status, setStatus] = useState("Not Checked In");
  const [checkIn, setCheckIn] = useState("--:--");
  const [checkOut, setCheckOut] = useState("--:--");
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaveRequests, setLeaveRequests] = useState([]);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const handleCheckIn = () => {
    if (status !== "Not Checked In") return;

    setCheckIn(new Date().toLocaleTimeString());
    setStatus("Present");
  };

  const handleCheckOut = () => {
    if (status !== "Present") return;

    setCheckOut(new Date().toLocaleTimeString());
    setStatus("Completed");
  };

  const handleLeaveSubmit = (e) => {
  e.preventDefault();

  if (!fromDate || !toDate || !reason.trim()) {
    alert("Please fill in all leave details.");
    return;
  }

  if (toDate < fromDate) {
    alert("To Date cannot be earlier than From Date.");
    return;
  }

  const newRequest = {
    id: Date.now(),
    leaveType,
    fromDate,
    toDate,
    reason,
    status: "Pending"
  };

  setLeaveRequests((previousRequests) => [
    ...previousRequests,
    newRequest
  ]);

  setFromDate("");
  setToDate("");
  setReason("");

  alert("Leave request submitted successfully!");
};

  return (
    <div className="attendance-page">

      <header className="dashboard-header">
        <div>
          <h1>GMT Employee Workspace</h1>
          <p>Attendance & Leave Management</p>
        </div>

        <div className="employee-profile">
          <div className="profile-avatar">E</div>
          <div>
            <strong>Employee</strong>
            <p>Team Member</p>
          </div>
        </div>
      </header>

      <main className="attendance-content">

        <section className="welcome-section">
          <div>
            <h2>Welcome Back!</h2>
            <p>Manage your daily attendance here.</p>
          </div>
          <span>{today}</span>
        </section>

        <section className="attendance-summary">
          <div className="summary-card">
            <p>Today's Status</p>
            <h2>{status}</h2>
          </div>

          <div className="summary-card">
            <p>Check In Time</p>
            <h2>{checkIn}</h2>
          </div>

          <div className="summary-card">
            <p>Check Out Time</p>
            <h2>{checkOut}</h2>
          </div>
        </section>

        <section className="attendance-action">
          <h2>Mark Your Attendance</h2>
          <p>Record your check-in and check-out for today.</p>

          <div className="attendance-buttons">
            <button
              onClick={handleCheckIn}
              disabled={status !== "Not Checked In"}
            >
              Check In
            </button>

            <button
              onClick={handleCheckOut}
              disabled={status !== "Present"}
            >
              Check Out
            </button>
          </div>
        </section>

        <section className="attendance-history">
          <h2>Today's Attendance Record</h2>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>{today}</td>
                <td>{checkIn}</td>
                <td>{checkOut}</td>
                <td>{status}</td>
              </tr>
            </tbody>
          </table>
        </section>

<section className="leave-management">
  <h2>Leave Management</h2>
  <p>Apply for leave and track your requests.</p>

  <div className="leave-summary">
    <div className="leave-card">
      <p>Casual Leave</p>
      <h2>12 Days</h2>
    </div>

    <div className="leave-card">
      <p>Sick Leave</p>
      <h2>10 Days</h2>
    </div>

    <div className="leave-card">
      <p>Earned Leave</p>
      <h2>15 Days</h2>
    </div>
  </div>

  <div className="leave-form-card">
    <h3>Apply for Leave</h3>

    <form onSubmit={handleLeaveSubmit}>
      <label>Leave Type</label>
      <select
        value={leaveType}
        onChange={(e) => setLeaveType(e.target.value)}
      >
        <option>Casual Leave</option>
        <option>Sick Leave</option>
        <option>Earned Leave</option>
      </select>

      <label>From Date</label>
      <input
        type="date"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
        required
      />

      <label>To Date</label>
      <input
        type="date"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
        min={fromDate || undefined}
        required
      />

      <label>Reason</label>
      <textarea
        placeholder="Enter your reason for leave..."
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        required
      />

      <button type="submit">Submit Leave Request</button>
    </form>
  </div>

  <div className="leave-history">
    <h3>Leave Request History</h3>

    <table>
      <thead>
        <tr>
          <th>Leave Type</th>
          <th>From</th>
          <th>To</th>
          <th>Reason</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {leaveRequests.length === 0 ? (
          <tr>
            <td colSpan="5">No leave requests submitted yet.</td>
          </tr>
        ) : (
          leaveRequests.map((request) => (
            <tr key={request.id}>
              <td>{request.leaveType}</td>
              <td>{request.fromDate}</td>
              <td>{request.toDate}</td>
              <td>{request.reason}</td>
              <td>{request.status}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</section>

      </main>
    </div>
  );
}

export default Attendance;
