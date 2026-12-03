// List of departments (used in dropdowns)
const departments = ["Development", "HR", "Marketing", "Finance", "Sales"];

// Sample employees (shown the first time the page opens)
const defaultEmployees = [
  { id: 1,  name: "Ravi Kumar",     email: "ravi@company.com",     phone: "9876543210", department: "Development", role: "Frontend Developer", joiningDate: "2023-06-12", status: "Active" },
  { id: 2,  name: "Priya Sharma",   email: "priya@company.com",    phone: "9123456780", department: "HR",          role: "HR Executive",       joiningDate: "2022-03-01", status: "Active" },
  { id: 3,  name: "Arjun Reddy",    email: "arjun@company.com",    phone: "9988776655", department: "Marketing",   role: "Marketing Lead",     joiningDate: "2021-09-15", status: "Inactive" },
  { id: 4,  name: "Sneha Patel",    email: "sneha@company.com",    phone: "9876501234", department: "Finance",     role: "Accountant",         joiningDate: "2022-07-20", status: "Active" },
  { id: 5,  name: "Kiran Rao",      email: "kiran@company.com",    phone: "9812345670", department: "Sales",       role: "Sales Executive",    joiningDate: "2023-01-10", status: "Active" },
  { id: 6,  name: "Anitha Reddy",   email: "anitha@company.com",   phone: "9701234567", department: "Development", role: "Backend Developer",  joiningDate: "2021-11-05", status: "Active" },
  { id: 7,  name: "Suresh Babu",    email: "suresh@company.com",   phone: "9966554433", department: "Development", role: "Full Stack Developer", joiningDate: "2020-08-18", status: "Active" },
  { id: 8,  name: "Meena Kumari",   email: "meena@company.com",    phone: "9123987654", department: "HR",          role: "HR Manager",         joiningDate: "2019-04-25", status: "Active" },
  { id: 9,  name: "Vikram Singh",   email: "vikram@company.com",   phone: "9090909090", department: "Sales",       role: "Sales Manager",      joiningDate: "2020-02-14", status: "Inactive" },
  { id: 10, name: "Lakshmi Devi",   email: "lakshmi@company.com",  phone: "9848012345", department: "Finance",     role: "Finance Manager",    joiningDate: "2018-12-03", status: "Active" },
  { id: 11, name: "Rahul Verma",    email: "rahul@company.com",    phone: "9505050505", department: "Marketing",   role: "Content Writer",     joiningDate: "2023-09-01", status: "Active" },
  { id: 12, name: "Divya Nair",     email: "divya@company.com",    phone: "9000112233", department: "Development", role: "UI/UX Designer",     joiningDate: "2022-05-30", status: "Inactive" }
];

// READ: get all employees from localStorage
function getEmployees() {
  const saved = localStorage.getItem("employees");
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem("employees", JSON.stringify(defaultEmployees));
  return defaultEmployees;
}

// Save the full list back to localStorage
function saveEmployees(list) {
  localStorage.setItem("employees", JSON.stringify(list));
}

// Get one employee using the id
function getEmployeeById(id) {
  return getEmployees().find(e => e.id === Number(id));
}

// CREATE: add a new employee
function addEmployee(emp) {
  const list = getEmployees();
  list.push({ ...emp, id: Date.now() });
  saveEmployees(list);
}

// UPDATE: change details of an employee
function updateEmployee(id, data) {
  const list = getEmployees().map(e =>
    e.id === Number(id) ? { ...e, ...data } : e
  );
  saveEmployees(list);
}

// DELETE: remove an employee
function deleteEmployee(id) {
  const list = getEmployees().filter(e => e.id !== Number(id));
  saveEmployees(list);
}

// Makes typed text safe before showing it on the page
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}