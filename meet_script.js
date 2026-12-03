
// ======================================
// LOCAL STORAGE
// ======================================

function loadData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

let meetings = loadData("meetings");
let announcements = loadData("announcements");
let notifications = loadData("notifications");

function saveData() {
    localStorage.setItem("meetings", JSON.stringify(meetings));
    localStorage.setItem("announcements", JSON.stringify(announcements));
    localStorage.setItem("notifications", JSON.stringify(notifications));
}

function generateId() {
    return Date.now().toString() +
        Math.random().toString(16).slice(2);
}


// ======================================
// NAVIGATION
// ======================================

function showSection(sectionId, button) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");

    document.querySelectorAll(".nav-btn").forEach(nav => {
        nav.classList.remove("active");
    });

    if (button && button.classList.contains("nav-btn")) {
        button.classList.add("active");
    } else {
        const matchingButton = document.querySelector(
            `.nav-btn[onclick*="'${sectionId}'"]`
        );

        if (matchingButton) {
            matchingButton.classList.add("active");
        }
    }

    if (sectionId === "notifications") {
        displayNotifications();
    }
}


// ======================================
// NOTIFICATION COUNT AND CREATION
// ======================================

function addNotification(title, message, type) {
    notifications.unshift({
        id: generateId(),
        title,
        message,
        type,
        date: new Date().toLocaleString(),
        read: false
    });

    saveData();
    displayNotifications();
    updateUnreadCount();
}

function updateUnreadCount() {
    const unreadCount = notifications.filter(
        notification => !notification.read
    ).length;

    const headerCount = document.getElementById("unreadCount");
    const menuCount = document.getElementById("menuUnreadCount");

    headerCount.textContent = unreadCount;
    headerCount.style.display =
        unreadCount > 0 ? "inline-flex" : "none";

    menuCount.textContent = unreadCount;
    menuCount.style.display =
        unreadCount > 0 ? "inline-flex" : "none";

    document.getElementById("unreadNotifications").textContent =
        unreadCount;

    document.getElementById("totalNotifications").textContent =
        notifications.length;
}


// ======================================
// MEETINGS MANAGEMENT
// ======================================

const meetingForm = document.getElementById("meetingForm");
const meetingType = document.getElementById("meetingType");

function toggleMeetingFields() {
    const isOnline = meetingType.value === "Online";

    document.getElementById("onlineField").classList.toggle(
        "hidden", !isOnline
    );

    document.getElementById("offlineField").classList.toggle(
        "hidden", isOnline
    );

    document.getElementById("meetingLink").required = isOnline;
    document.getElementById("meetingVenue").required = !isOnline;
}

meetingType.addEventListener("change", toggleMeetingFields);
toggleMeetingFields();

function getMeetingStatus(date, time) {
    const meetingDateTime = new Date(`${date}T${time || "23:59"}`);
    return meetingDateTime >= new Date() ? "Upcoming" : "Completed";
}

meetingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("meetingId").value;
    const title = document.getElementById("meetingTitle").value.trim();
    const date = document.getElementById("meetingDate").value;
    const time = document.getElementById("meetingTime").value;
    const type = meetingType.value;
    const description =
        document.getElementById("meetingDescription").value.trim();

    let location = "";

    if (type === "Online") {
        const link = document.getElementById("meetingLink").value.trim();

        try {
            const parsedLink = new URL(link);

            if (!["http:", "https:"].includes(parsedLink.protocol)) {
                throw new Error("Invalid URL");
            }
        } catch (error) {
            alert("Please enter a valid meeting URL.");
            return;
        }

        location = link;
    } else {
        location = document.getElementById("meetingVenue").value.trim();

        if (!location) {
            alert("Please enter the meeting venue.");
            return;
        }
    }

    const meeting = {
        id: id || generateId(),
        title,
        date,
        time,
        type,
        location,
        description
    };

    if (id) {
        const index = meetings.findIndex(item => item.id === id);

        if (index !== -1) {
            meetings[index] = meeting;
        }
    } else {
        meetings.push(meeting);

        addNotification(
            "New Meeting Scheduled",
            `${title} | ${date} at ${time} | ${type}: ${location}`,
            "meeting"
        );
    }

    saveData();
    displayMeetings();
    resetMeetingForm();
});

function displayMeetings() {
    const tbody = document.getElementById("meetingTableBody");
    const search = document.getElementById("meetingSearch")
        .value.toLowerCase();

    tbody.innerHTML = "";

    const filteredMeetings = meetings.filter(meeting => {
        const text = [
            meeting.title,
            meeting.type || "Offline",
            meeting.location || ""
        ].join(" ").toLowerCase();

        return text.includes(search);
    });

    if (filteredMeetings.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 7;
        cell.className = "empty-message";
        cell.textContent = "No meetings found.";
        row.appendChild(cell);
        tbody.appendChild(row);
    }

    filteredMeetings.forEach(meeting => {
        const type = meeting.type || "Offline";
        const location = meeting.location || "";
        const status = getMeetingStatus(meeting.date, meeting.time);

        const tr = document.createElement("tr");

        [meeting.title, meeting.date, meeting.time, type].forEach(value => {
            const td = document.createElement("td");
            td.textContent = value || "";
            tr.appendChild(td);
        });

        const locationCell = document.createElement("td");

        if (type === "Online" && location) {
            const link = document.createElement("a");
            link.href = location;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Join Meeting";
            link.className = "meeting-link";
            locationCell.appendChild(link);
        } else {
            locationCell.textContent = location;
        }

        tr.appendChild(locationCell);

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status-badge ${status.toLowerCase()}`;
        badge.textContent = status;

        statusCell.appendChild(badge);
        tr.appendChild(statusCell);

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editMeeting(meeting.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteMeeting(meeting.id));

        actionsCell.append(editButton, deleteButton);
        tr.appendChild(actionsCell);

        tbody.appendChild(tr);
    });

    updateMeetingStats();
}

function updateMeetingStats() {
    const upcoming = meetings.filter(meeting =>
        getMeetingStatus(meeting.date, meeting.time) === "Upcoming"
    ).length;

    document.getElementById("totalMeetings").textContent = meetings.length;
    document.getElementById("upcomingMeetings").textContent = upcoming;
    document.getElementById("completedMeetings").textContent =
        meetings.length - upcoming;
}

function editMeeting(id) {
    const meeting = meetings.find(item => item.id === id);
    if (!meeting) return;

    document.getElementById("meetingId").value = meeting.id;
    document.getElementById("meetingTitle").value = meeting.title;
    document.getElementById("meetingDate").value = meeting.date;
    document.getElementById("meetingTime").value = meeting.time;
    meetingType.value = meeting.type || "Offline";
    document.getElementById("meetingDescription").value =
        meeting.description || "";

    toggleMeetingFields();

    if (meeting.type === "Online") {
        document.getElementById("meetingLink").value =
            meeting.location || "";
    } else {
        document.getElementById("meetingVenue").value =
            meeting.location || "";
    }

    document.getElementById("meetingFormTitle").textContent = "Edit Meeting";
    document.getElementById("meetingSubmitBtn").textContent = "Update Meeting";
    document.getElementById("cancelEditBtn").classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteMeeting(id) {
    if (!confirm("Are you sure you want to delete this meeting?")) return;

    meetings = meetings.filter(meeting => meeting.id !== id);

    saveData();
    displayMeetings();
}

function resetMeetingForm() {
    meetingForm.reset();

    document.getElementById("meetingId").value = "";
    document.getElementById("meetingFormTitle").textContent =
        "Schedule New Meeting";
    document.getElementById("meetingSubmitBtn").textContent =
        "Schedule Meeting";
    document.getElementById("cancelEditBtn").classList.add("hidden");

    toggleMeetingFields();
}

document.getElementById("meetingSearch").addEventListener(
    "input", displayMeetings
);


// ======================================
// ANNOUNCEMENTS MANAGEMENT
// ======================================

const announcementForm =
    document.getElementById("announcementForm");

const announcementCategory =
    document.getElementById("announcementCategory");

const announcementTime =
    document.getElementById("announcementTime");

const announcementTimeField =
    document.getElementById("announcementTimeField");

// IMPORTANT: Hide time for Holiday category
function toggleAnnouncementTime() {
    const isHoliday = announcementCategory.value === "Holiday";

    announcementTimeField.classList.toggle("hidden", isHoliday);

    announcementTime.required = !isHoliday;

    if (isHoliday) {
        announcementTime.value = "";
    }
}

announcementCategory.addEventListener(
    "change", toggleAnnouncementTime
);

// Set correct field visibility when page loads
toggleAnnouncementTime();


announcementForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("announcementTitle")
        .value.trim();

    const category = announcementCategory.value;

    const date = document.getElementById("announcementDate").value;

    // Holiday announcements do not need a time
    const time = category === "Holiday"
        ? "Not Applicable"
        : announcementTime.value;

    const description =
        document.getElementById("announcementDescription")
        .value.trim();

    const announcement = {
        id: generateId(),
        title,
        category,
        date,
        time,
        description,
        publishedAt: new Date().toLocaleString()
    };

    announcements.unshift(announcement);

    const notificationMessage = category === "Holiday"
        ? `${title} | Date: ${date} | Holiday Announcement`
        : `${title} | ${date} at ${time} | Category: ${category}`;

    addNotification(
        "New Announcement Published",
        notificationMessage,
        "announcement"
    );

    saveData();
    displayAnnouncements();

    this.reset();

    // Restore default time field visibility
    toggleAnnouncementTime();
});


function displayAnnouncements() {
    const list = document.getElementById("announcementList");

    const search = document.getElementById("announcementSearch")
        .value.toLowerCase();

    list.innerHTML = "";

    const filtered = announcements.filter(item => {
        return [
            item.title,
            item.category,
            item.description
        ].join(" ").toLowerCase().includes(search);
    });

    if (filtered.length === 0) {
        list.innerHTML =
            '<p class="empty-message">No announcements found.</p>';
    }

    filtered.forEach(item => {
        const article = document.createElement("div");
        article.className = "announcement-item";

        const heading = document.createElement("h4");
        heading.textContent = item.title;

        const category = document.createElement("span");
        category.className = "category-badge";
        category.textContent = item.category;

        heading.appendChild(category);

        const description = document.createElement("p");
        description.textContent = item.description;

        const date = document.createElement("div");
        date.className = "announcement-meta";
        date.textContent = `Announcement Date: ${item.date}`;

        const time = document.createElement("div");
        time.className = "announcement-meta";
        time.textContent = item.category === "Holiday"
            ? "Time: Not Applicable"
            : `Time: ${item.time || "Not specified"}`;

        const published = document.createElement("div");
        published.className = "announcement-meta";
        published.textContent =
            `Published on: ${item.publishedAt || item.date}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteAnnouncement(item.id);
        });

        article.append(
            heading,
            description,
            date,
            time,
            published,
            deleteButton
        );

        list.appendChild(article);
    });

    document.getElementById("totalAnnouncements").textContent =
        announcements.length;
}

function deleteAnnouncement(id) {
    if (!confirm("Delete this announcement?")) return;

    announcements = announcements.filter(item => item.id !== id);

    saveData();
    displayAnnouncements();
}

document.getElementById("announcementSearch").addEventListener(
    "input", displayAnnouncements
);


// ======================================
// NOTIFICATIONS MANAGEMENT
// ======================================

function displayNotifications() {
    const list = document.getElementById("notificationList");
    list.innerHTML = "";

    if (notifications.length === 0) {
        list.innerHTML =
            '<p class="empty-message">No notifications available.</p>';
    }

    notifications.forEach(notification => {
        const item = document.createElement("div");

        item.className = notification.read
            ? "notification-item"
            : "notification-item unread";

        const content = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = notification.title;

        const message = document.createElement("p");
        message.textContent = notification.message;

        const time = document.createElement("div");
        time.className = "notification-time";
        time.textContent = notification.date;

        content.append(title, message, time);
        item.appendChild(content);

        if (!notification.read) {
            const readButton = document.createElement("button");
            readButton.className = "action-btn edit-btn";
            readButton.textContent = "Mark as Read";

            readButton.addEventListener("click", () => {
                markAsRead(notification.id);
            });

            item.appendChild(readButton);
        } else {
            const readLabel = document.createElement("span");
            readLabel.className = "notification-time";
            readLabel.textContent = "✓ Read";
            item.appendChild(readLabel);
        }

        list.appendChild(item);
    });

    updateUnreadCount();
}

function markAsRead(id) {
    const notification = notifications.find(item => item.id === id);

    if (notification) {
        notification.read = true;
        saveData();
        displayNotifications();
    }
}

function markAllAsRead() {
    notifications.forEach(notification => {
        notification.read = true;
    });

    saveData();
    displayNotifications();
}


// ======================================
// INITIAL PAGE LOAD
// ======================================

displayMeetings();
displayAnnouncements();
toggleAnnouncementTime();
displayNotifications();
updateUnreadCount();
