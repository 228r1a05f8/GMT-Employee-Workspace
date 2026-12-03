// Get elements from the page
const searchInput  = document.getElementById("search");
const deptFilter   = document.getElementById("deptFilter");
const statusFilter = document.getElementById("statusFilter");
const empBody      = document.getElementById("empBody");
const countEl      = document.getElementById("count");

// Add department names to the department dropdown
departments.forEach(d => {
  deptFilter.innerHTML += `<option value="${d}">${d}</option>`;
});

// Show employees in the table (with search and filters applied)
function renderEmployees() {
  const search = searchInput.value.toLowerCase();
  const dept   = deptFilter.value;
  const status = statusFilter.value;

  // Keep only the employees that match everything
  const filtered = getEmployees().filter(e => {
    const matchSearch =
      e.name.toLowerCase().includes(search) ||
      e.email.toLowerCase().includes(search);
    const matchDept   = dept === "All" || e.department === dept;
    const matchStatus = status === "All" || e.status === status;
    return matchSearch && matchDept && matchStatus;
  });

  // Show how many were found
  countEl.textContent = filtered.length;

  // If nothing found
  if (filtered.length === 0) {
    empBody.innerHTML =
      `<tr><td colspan="6" class="center">No employees found</td></tr>`;
    return;
  }

  // Build one row for each employee
  empBody.innerHTML = filtered.map(e => `
    <tr>
      <td>${escapeHTML(e.name)}</td>
      <td>${escapeHTML(e.email)}</td>
      <td>${escapeHTML(e.department)}</td>
      <td>${escapeHTML(e.role)}</td>
      <td><span class="badge ${e.status}">${e.status}</span></td>
      <td class="actions">
        <a href="employee-profile.html?id=${e.id}" class="btn">View</a>
        <a href="employee-form.html?id=${e.id}" class="btn btn-edit">Edit</a>
        <button class="btn btn-delete"
                data-id="${e.id}"
                data-name="${escapeHTML(e.name)}">Delete</button>
      </td>
    </tr>
  `).join("");
}

// Delete button click
empBody.addEventListener("click", (event) => {
  const btn = event.target.closest(".btn-delete");
  if (!btn) return;                       // clicked something else

  if (confirm(`Delete ${btn.dataset.name}?`)) {
    deleteEmployee(btn.dataset.id);
    renderEmployees();                    // refresh the table
  }
});

// Run again whenever the user types or changes a filter
searchInput.addEventListener("input", renderEmployees);
deptFilter.addEventListener("change", renderEmployees);
statusFilter.addEventListener("change", renderEmployees);

// Show the table when the page first opens
renderEmployees();