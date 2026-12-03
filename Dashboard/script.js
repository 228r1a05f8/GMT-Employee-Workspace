
const app = document.getElementById("app");
const pageTitle = document.getElementById("pageTitle");

let projects = [];
let tasks = [];
let reports = [];

const modules = {
    dashboard: "Dashboard",
    meetings: "Meetings",
    announcements: "Announcements",
    notifications: "Notifications",
    attendance: "Attendance",
    leave: "Leave Management",
    "create-project": "Create Project",
    "assign-work": "Assign Work",
    "task-status": "Task Status",
    "daily-reports": "Daily Reports",
    "report-history": "Report History",
    settings: "Settings"
};

// DASHBOARD

function dashboardPage() {
    return `
    <div class="welcome">
        <h1>Welcome to GMT Dashboard 👋</h1>
        <p>Organization overview and employee activities.</p>
    </div>

    <div class="stats">
        <div class="card">
            <p>Total Employees</p>
            <h2>250</h2>
        </div>

        <div class="card">
            <p>Active Projects</p>
            <h2>${projects.length}</h2>
        </div>

        <div class="card">
            <p>Assigned Tasks</p>
            <h2>${tasks.length}</h2>
        </div>

        <div class="card">
            <p>Daily Reports</p>
            <h2>${reports.length}</h2>
        </div>
    </div>

    <div class="section">
        <h3>Quick Access</h3>
        <p>Create projects, assign work and monitor employee activities.</p>
    </div>`;
}

// GENERIC MODULE

function simplePage(title, description) {
    return `
    <div class="welcome">
        <h1>${title}</h1>
        <p>${description}</p>
    </div>

    <div class="section">
        <h3>${title} Management</h3>
        <p>Manage and monitor ${title.toLowerCase()} here.</p>
    </div>`;
}

// CREATE PROJECT

function createProjectPage() {
    return `
    <div class="welcome">
        <h1>Create Project</h1>
        <p>Create and manage organization projects.</p>
    </div>

    <div class="section">
        <form id="projectForm">

            <div class="form-group">
                <label>Project Name</label>
                <input name="name" required placeholder="Enter project name">
            </div>

            <div class="form-group">
                <label>Project Manager</label>
                <input name="manager" required placeholder="Manager name">
            </div>

            <div class="form-group">
                <label>Start Date</label>
                <input name="date" type="date" required>
            </div>

            <div class="form-group">
                <label>Description</label>
                <textarea name="description" placeholder="Project details"></textarea>
            </div>

            <button class="btn">Create Project</button>

        </form>
    </div>`;
}

// ASSIGN WORK

function assignWorkPage() {
    return `
    <div class="welcome">
        <h1>Assign Work</h1>
        <p>Assign tasks to employees.</p>
    </div>

    <div class="section">
        <form id="taskForm">

            <div class="form-group">
                <label>Task Name</label>
                <input name="name" required placeholder="Enter task">
            </div>

            <div class="form-group">
                <label>Employee Name</label>
                <input name="employee" required placeholder="Employee name">
            </div>

            <div class="form-group">
                <label>Due Date</label>
                <input name="date" type="date" required>
            </div>

            <div class="form-group">
                <label>Priority</label>
                <select name="priority">
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                </select>
            </div>

            <button class="btn">Assign Task</button>

        </form>
    </div>`;
}

// TASK STATUS

function taskStatusPage() {
    return `
    <div class="welcome">
        <h1>Task Status</h1>
        <p>Monitor assigned employee tasks.</p>
    </div>

    <div class="section">
        <table>
            <thead>
                <tr>
                    <th>Task</th>
                    <th>Employee</th>
                    <th>Due Date</th>
                    <th>Priority</th>
                    <th>Status</th>
                </tr>
            </thead>

            <tbody>
                ${tasks.map((task, i) => `
                    <tr>
                        <td>${escapeHTML(task.name)}</td>
                        <td>${escapeHTML(task.employee)}</td>
                        <td>${escapeHTML(task.date)}</td>
                        <td>${escapeHTML(task.priority)}</td>
                        <td>
                            <select data-task="${i}" class="task-status">
                                ${["Pending","In Progress","Completed"].map(status =>
                                    `<option ${task.status === status ? "selected" : ""}>${status}</option>`
                                ).join("")}
                            </select>
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    </div>`;
}

// DAILY REPORTS

function dailyReportsPage() {
    return `
    <div class="welcome">
        <h1>Daily Reports</h1>
        <p>Submit your daily work updates.</p>
    </div>

    <div class="section">
        <form id="reportForm">

            <div class="form-group">
                <label>Employee Name</label>
                <input name="employee" required>
            </div>

            <div class="form-group">
                <label>Report Date</label>
                <input name="date" type="date" required>
            </div>

            <div class="form-group">
                <label>Work Completed</label>
                <textarea name="work" required></textarea>
            </div>

            <div class="form-group">
                <label>Pending Work</label>
                <textarea name="pending"></textarea>
            </div>

            <button class="btn">Submit Report</button>

        </form>
    </div>`;
}

// REPORT HISTORY

function reportHistoryPage() {
    return `
    <div class="welcome">
        <h1>Report History</h1>
        <p>View previously submitted daily reports.</p>
    </div>

    <div class="section">
        <table>
            <thead>
                <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Completed Work</th>
                    <th>Pending Work</th>
                </tr>
            </thead>

            <tbody>
                ${reports.map(report => `
                    <tr>
                        <td>${escapeHTML(report.employee)}</td>
                        <td>${escapeHTML(report.date)}</td>
                        <td>${escapeHTML(report.work)}</td>
                        <td>${escapeHTML(report.pending || "None")}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    </div>`;
}

// BASIC HTML ESCAPING

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// PAGE ROUTING

function loadPage() {

    let page = location.hash.slice(1) || "dashboard";

    if (!modules[page]) {
        page = "dashboard";
    }

    pageTitle.textContent = modules[page];

    const descriptions = {
        meetings: "Schedule and manage team meetings.",
        announcements: "Share important company announcements.",
        notifications: "View important updates and alerts.",
        attendance: "Monitor employee attendance records.",
        leave: "Manage employee leave requests.",
        settings: "Manage dashboard preferences."
    };

    const renderers = {
        dashboard: dashboardPage,
        "create-project": createProjectPage,
        "assign-work": assignWorkPage,
        "task-status": taskStatusPage,
        "daily-reports": dailyReportsPage,
        "report-history": reportHistoryPage
    };

    app.innerHTML = renderers[page]
        ? renderers[page]()
        : simplePage(pageTitle.textContent, descriptions[page]);

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + page
        );
    });

    document.getElementById("sidebar").classList.remove("show");

    attachFormEvents();
}

// FORM EVENTS

function attachFormEvents() {

    const projectForm = document.getElementById("projectForm");

    if (projectForm) {
        projectForm.addEventListener("submit", function(e) {
            e.preventDefault();

            const data = new FormData(this);

            projects.push({
                name: data.get("name"),
                manager: data.get("manager"),
                date: data.get("date"),
                description: data.get("description")
            });

            alert("Project created successfully!");
            this.reset();
        });
    }

    const taskForm = document.getElementById("taskForm");

    if (taskForm) {
        taskForm.addEventListener("submit", function(e) {
            e.preventDefault();

            const data = new FormData(this);

            tasks.push({
                name: data.get("name"),
                employee: data.get("employee"),
                date: data.get("date"),
                priority: data.get("priority"),
                status: "Pending"
            });

            alert("Task assigned successfully!");
            this.reset();
        });
    }

    const reportForm = document.getElementById("reportForm");

    if (reportForm) {
        reportForm.addEventListener("submit", function(e) {
            e.preventDefault();

            const data = new FormData(this);

            reports.push({
                employee: data.get("employee"),
                date: data.get("date"),
                work: data.get("work"),
                pending: data.get("pending")
            });

            alert("Daily report submitted!");
            this.reset();
        });
    }

    document.querySelectorAll(".task-status").forEach(select => {
        select.addEventListener("change", function() {
            tasks[Number(this.dataset.task)].status = this.value;
        });
    });
}

// NAVIGATION

window.addEventListener("hashchange", loadPage);

document.getElementById("menuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("show");
});

// INITIAL PAGE

loadPage();
