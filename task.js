
// ===================================
// LOCAL STORAGE FUNCTIONS
// ===================================

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (error) {
        console.error("Unable to read saved data:", error);
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function generateId(prefix, data) {
    return prefix + String(data.length + 1).padStart(3, "0");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// ===================================
// NAVIGATION BUTTONS
// ===================================

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", function() {
        const pageId = this.dataset.page;

        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("active");
        });

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.getElementById(pageId).classList.add("active");
        this.classList.add("active");
    });
});

// ===================================
// CREATE PROJECT
// ===================================

const projectForm = document.getElementById("projectForm");

projectForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const projects = getData("projects");

    const start = document.getElementById("projectStart").value;
    const end = document.getElementById("projectEnd").value;

    if (end < start) {
        alert("End date must be after start date.");
        return;
    }

    const project = {
        id: generateId("PRJ", projects),
        name: document.getElementById("projectName").value.trim(),
        description: document.getElementById("projectDescription").value.trim(),
        manager: document.getElementById("projectManager").value.trim(),
        startDate: start,
        endDate: end
    };

    if (!project.name || !project.description || !project.manager) {
        alert("Please enter all project details.");
        return;
    }

    projects.push(project);
    saveData("projects", projects);

    projectForm.reset();

    document.getElementById("projectMessage").textContent =
        "Project created successfully!";

    document.getElementById("projectMessage").style.color = "green";

    refreshAll();
});

// ===================================
// DISPLAY PROJECTS
// ===================================

function displayProjects() {
    const projects = getData("projects");
    const tasks = getData("tasks");
    const container = document.getElementById("projectList");

    if (projects.length === 0) {
        container.innerHTML = '<p class="empty">No projects created yet.</p>';
        return;
    }

    container.innerHTML = projects.map(project => {
        const relatedTasks = tasks.filter(
            task => task.projectId === project.id
        );

        const completedTasks = relatedTasks.filter(
            task => task.status === "Completed"
        ).length;

        const progress = relatedTasks.length === 0
            ? 0
            : Math.round(completedTasks / relatedTasks.length * 100);

        return `
            <div class="project-card">
                <h3>${escapeHTML(project.name)}</h3>
                <p>${escapeHTML(project.description)}</p>
                <p>Project ID: ${escapeHTML(project.id)}</p>
                <p>Manager: ${escapeHTML(project.manager)}</p>
                <p>Start Date: ${escapeHTML(project.startDate)}</p>
                <p>Deadline: ${escapeHTML(project.endDate)}</p>
                <p>Total Tasks: ${relatedTasks.length}</p>
                <p>Completed: ${completedTasks}</p>
                <strong>${progress}% Completed</strong>

                <div class="progress-bar">
                    <div class="progress-fill" style="width:${progress}%"></div>
                </div>

                <button type="button" data-delete-project="${escapeHTML(project.id)}">
                    Delete Project
                </button>
            </div>
        `;
    }).join("");
}

// ===================================
// DELETE PROJECT
// ===================================

document.getElementById("projectList").addEventListener("click", function(e) {
    const button = e.target.closest("[data-delete-project]");

    if (!button) return;

    const id = button.dataset.deleteProject;

    const tasks = getData("tasks");

    const hasTasks = tasks.some(task => task.projectId === id);

    if (hasTasks) {
        alert("This project has assigned tasks. Remove those tasks first.");
        return;
    }

    if (!confirm("Are you sure you want to delete this project?")) {
        return;
    }

    const projects = getData("projects").filter(
        project => project.id !== id
    );

    saveData("projects", projects);
    refreshAll();

    alert("Project deleted successfully!");
});

// ===================================
// PROJECT DROPDOWN
// ===================================

function populateProjectDropdowns() {
    const projects = getData("projects");

    const taskSelect = document.getElementById("taskProject");
    const reportSelect = document.getElementById("reportProject");

    function fillDropdown(select, placeholder) {
        const previousValue = select.value;

        select.innerHTML = `<option value="">${placeholder}</option>`;

        projects.forEach(project => {
            const option = document.createElement("option");
            option.value = project.id;
            option.textContent = project.name;
            select.appendChild(option);
        });

        if (projects.some(project => project.id === previousValue)) {
            select.value = previousValue;
        }
    }

    fillDropdown(taskSelect, "Select Project");
    fillDropdown(reportSelect, "Select Project");
}

// ===================================
// ASSIGN TASK
// ===================================

const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const tasks = getData("tasks");

    const employeeValue = document.getElementById("employee").value;
    const [employeeId, employeeName] = employeeValue.split("|");

    const projectId = document.getElementById("taskProject").value;

    const start = document.getElementById("startDate").value;
    const end = document.getElementById("dueDate").value;

    if (end < start) {
        alert("Due date must not be before start date.");
        return;
    }

    const projects = getData("projects");

    if (!projects.some(project => project.id === projectId)) {
        alert("Please create and select a valid project first.");
        return;
    }

    const task = {
        id: generateId("TASK", tasks),
        title: document.getElementById("taskTitle").value.trim(),
        description: document.getElementById("taskDescription").value.trim(),
        employeeId: employeeId,
        employee: employeeName,
        projectId: projectId,
        startDate: start,
        dueDate: end,
        status: "Pending"
    };

    if (!task.title || !task.description) {
        alert("Please enter task details.");
        return;
    }

    tasks.push(task);
    saveData("tasks", tasks);

    taskForm.reset();

    document.getElementById("taskMessage").textContent =
        "Task assigned successfully!";

    document.getElementById("taskMessage").style.color = "green";

    refreshAll();
});

// ===================================
// TASK STATUS
// ===================================

function displayTaskStatus() {
    const tasks = getData("tasks");
    const projects = getData("projects");
    const container = document.getElementById("taskStatusList");

    if (tasks.length === 0) {
        container.innerHTML = `
            <tr><td colspan="7">No tasks assigned yet.</td></tr>
        `;
        return;
    }

    container.innerHTML = tasks.map(task => {
        const project = projects.find(p => p.id === task.projectId);

        return `
            <tr>
                <td>${escapeHTML(task.id)}</td>
                <td>${escapeHTML(task.title)}</td>
                <td>${escapeHTML(task.employee)}</td>
                <td>${escapeHTML(project ? project.name : "Unknown")}</td>
                <td>${escapeHTML(task.dueDate)}</td>
                <td>
                    <select id="status-${escapeHTML(task.id)}">
                        <option value="Pending" ${task.status === "Pending" ? "selected" : ""}>Pending</option>
                        <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
                    </select>
                </td>
                <td>
                    <button type="button" class="update-btn"
                        data-update-task="${escapeHTML(task.id)}">
                        Update
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

document.getElementById("taskStatusList").addEventListener("click", function(e) {
    const button = e.target.closest("[data-update-task]");

    if (!button) return;

    const id = button.dataset.updateTask;
    const selectedStatus = document.getElementById("status-" + id).value;

    const tasks = getData("tasks");

    const task = tasks.find(t => t.id === id);

    if (!task) {
        alert("Task not found.");
        return;
    }

    task.status = selectedStatus;

    saveData("tasks", tasks);
    refreshAll();

    alert("Task status updated successfully!");
});

// ===================================
// DAILY WORK REPORT
// ===================================

const reportForm = document.getElementById("reportForm");

reportForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const reports = getData("reports");

    const employeeValue = document.getElementById("reportEmployee").value;
    const [employeeId, employeeName] = employeeValue.split("|");

    const projectId = document.getElementById("reportProject").value;

    const hours = Number(document.getElementById("hoursWorked").value);

    if (!getData("projects").some(p => p.id === projectId)) {
        alert("Please select a valid project.");
        return;
    }

    if (!Number.isFinite(hours) || hours < 0.5 || hours > 24) {
        alert("Enter valid working hours between 0.5 and 24.");
        return;
    }

    const report = {
        id: generateId("REP", reports),
        employeeId: employeeId,
        employee: employeeName,
        projectId: projectId,
        date: document.getElementById("reportDate").value,
        description: document.getElementById("workDescription").value.trim(),
        hours: hours
    };

    if (!report.description) {
        alert("Please enter your work description.");
        return;
    }

    reports.push(report);
    saveData("reports", reports);

    reportForm.reset();

    document.getElementById("reportMessage").textContent =
        "Daily report submitted successfully!";

    document.getElementById("reportMessage").style.color = "green";

    refreshAll();
});

// ===================================
// REPORT HISTORY
// ===================================

function displayReports() {
    const reports = getData("reports");
    const projects = getData("projects");
    const container = document.getElementById("reportHistory");

    if (reports.length === 0) {
        container.innerHTML = `
            <tr><td colspan="6">No reports submitted yet.</td></tr>
        `;
        return;
    }

    container.innerHTML = reports.map(report => {
        const project = projects.find(p => p.id === report.projectId);

        return `
            <tr>
                <td>${escapeHTML(report.id)}</td>
                <td>${escapeHTML(report.employee)}</td>
                <td>${escapeHTML(project ? project.name : "Unknown")}</td>
                <td>${escapeHTML(report.date)}</td>
                <td>${escapeHTML(report.description)}</td>
                <td>${escapeHTML(report.hours)}</td>
            </tr>
        `;
    }).join("");
}

// ===================================
// DASHBOARD
// ===================================

function updateDashboard() {
    const projects = getData("projects");
    const tasks = getData("tasks");

    document.getElementById("totalProjects").textContent = projects.length;
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

// ===================================
// REFRESH ALL MODULES
// ===================================

function refreshAll() {
    populateProjectDropdowns();
    displayProjects();
    displayTaskStatus();
    displayReports();
    updateDashboard();
}

// ===================================
// INITIALIZE APPLICATION
// ===================================

refreshAll();

console.log("Employee Management System loaded successfully!");
