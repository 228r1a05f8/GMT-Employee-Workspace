const form = document.getElementById("empForm");
const fields = ["name", "email", "phone", "department", "role", "joiningDate", "status"];

// Add department names to the dropdown
const deptSelect = document.getElementById("department");
departments.forEach(d => {
  deptSelect.innerHTML += `<option value="${d}">${d}</option>`;
});

// Check if we are editing (address looks like: employee-form.html?id=3)
const editId = new URLSearchParams(window.location.search).get("id");

if (editId) {
  const emp = getEmployeeById(editId);

  if (!emp) {
    alert("Employee not found");
    window.location.href = "employees.html";
  } else {
    // Change heading and button text
    document.getElementById("formTitle").textContent = "Edit Employee";
    document.getElementById("submitBtn").textContent = "Update";

    // Fill the form with old details
    fields.forEach(f => {
      document.getElementById(f).value = emp[f];
    });
  }
}

// Check the form data. Returns true if everything is correct.
function validate(data) {
  let valid = true;

  function setError(field, message) {
    const el = document.getElementById(field + "Err");
    if (el) el.textContent = message;
    if (message) valid = false;
  }

  setError("name",
    data.name ? "" : "Name is required");

  setError("email",
    /^\S+@\S+\.\S+$/.test(data.email) ? "" : "Enter a valid email");

  setError("phone",
    /^\d{10}$/.test(data.phone) ? "" : "Phone must be 10 digits");

  setError("role",
    data.role ? "" : "Role is required");

  setError("joiningDate",
    data.joiningDate ? "" : "Joining date is required");

  return valid;
}

// When the form is submitted
form.addEventListener("submit", (e) => {
  e.preventDefault();                     // stop the page from reloading

  // Collect all values into one object
  const data = {};
  fields.forEach(f => {
    data[f] = document.getElementById(f).value.trim();
  });

  if (!validate(data)) return;            // stop if there are errors

  if (editId) {
    updateEmployee(editId, data);         // Edit mode
  } else {
    addEmployee(data);                    // Add mode
  }

  window.location.href = "employees.html"; // go back to the list
});