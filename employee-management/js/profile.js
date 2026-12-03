// Read the id from the address (employee-profile.html?id=2)
const id = new URLSearchParams(window.location.search).get("id");
const emp = getEmployeeById(id);
const profile = document.getElementById("profile");

if (!emp) {
  // Employee not found
  profile.innerHTML = `
    <p>Employee not found.</p>
    <a href="employees.html" class="btn">Back</a>
  `;
} else {
  // Show employee details
  profile.innerHTML = `
    <div class="avatar">${escapeHTML(emp.name.charAt(0))}</div>
    <h2>${escapeHTML(emp.name)}</h2>
    <p>${escapeHTML(emp.role)}</p>
    <span class="badge ${emp.status}">${emp.status}</span>

    <div class="profile-details">
      <p><b>Email:</b> ${escapeHTML(emp.email)}</p>
      <p><b>Phone:</b> ${escapeHTML(emp.phone)}</p>
      <p><b>Department:</b> ${escapeHTML(emp.department)}</p>
      <p><b>Joined:</b> ${emp.joiningDate}</p>
    </div>

    <div class="form-actions">
      <a href="employee-form.html?id=${emp.id}" class="btn btn-edit">Edit</a>
      <button id="deleteBtn" class="btn btn-delete">Delete</button>
      <a href="employees.html" class="btn">Back</a>
    </div>
  `;

  // Delete button
  document.getElementById("deleteBtn").addEventListener("click", () => {
    if (confirm(`Delete ${emp.name}?`)) {
      deleteEmployee(emp.id);
      window.location.href = "employees.html";
    }
  });
}