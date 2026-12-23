/* ==================================
   REMEMBER ME
   APPLICATION LOGIC
================================== */


/* DATA STORAGE */

let tasks = JSON.parse(localStorage.getItem("rm_tasks")) || [];

let loved = JSON.parse(localStorage.getItem("rm_loved")) || [];

let birthdays = JSON.parse(localStorage.getItem("rm_birthdays")) || [];

let anniversaries = JSON.parse(localStorage.getItem("rm_anniversaries")) || [];

let meetings = JSON.parse(localStorage.getItem("rm_meetings")) || [];


function saveData() {

    localStorage.setItem("rm_tasks", JSON.stringify(tasks));

    localStorage.setItem("rm_loved", JSON.stringify(loved));

    localStorage.setItem("rm_birthdays", JSON.stringify(birthdays));

    localStorage.setItem("rm_anniversaries", JSON.stringify(anniversaries));

    localStorage.setItem("rm_meetings", JSON.stringify(meetings));

}


/* DATE HELPERS */

function localDate(date = new Date()) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

let selectedDate = localDate();

let calendarDate = new Date();


/* NAVIGATION */

const navButtons = document.querySelectorAll(".nav-btn");

const pages = document.querySelectorAll(".page");

const titles = {

    dashboard: "Your little space ☁️",

    tasks: "Daily Tasks ☁️",

    loved: "People Who Matter 💗",

    birthdays: "Birthday Reminders 🎂",

    anniversaries: "Special Anniversaries 💍",

    meetings: "Meeting Schedule 📅"

};


function showSection(section) {

    pages.forEach(page => {

        page.classList.remove("active");

    });

    document.getElementById(section).classList.add("active");

    navButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.section === section
        );

    });

    document.getElementById("pageTitle").textContent = titles[section];

    document.getElementById("sidebar").classList.remove("open");

    renderAll();

}


navButtons.forEach(button => {

    button.addEventListener("click", () => {

        showSection(button.dataset.section);

    });

});


/* MOBILE SIDEBAR */

document.getElementById("menuBtn").addEventListener("click", () => {

    document.getElementById("sidebar").classList.toggle("open");

});


/* DATE DISPLAY */

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


/* MODALS */

function openForm(id) {

    document.getElementById(id).classList.add("show");

}


function closeForm(id) {

    document.getElementById(id).classList.remove("show");

}


/* TOAST MESSAGE */

function toast(message) {

    const element = document.getElementById("toast");

    element.textContent = message;

    element.classList.add("show");

    setTimeout(() => {

        element.classList.remove("show");

    }, 2500);

}


/* CLOUD TYPES */

const clouds = {

    white: "☁️",

    grey: "🌫️",

    black: "⛈️",

    rain: "🌧️"

};


/* ADD TASK */

document.getElementById("addTaskForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("taskName").value.trim();

    const date = document.getElementById("taskDate").value;

    const start = document.getElementById("taskStart").value;

    const end = document.getElementById("taskEnd").value;

    const priority = document.getElementById("taskPriority").value;

    if (!name || !date) {

        toast("Please enter the task and date.");

        return;

    }

    if (start && end && start > end) {

        toast("End date cannot be before start date.");

        return;

    }

    const task = {

        id: Date.now(),

        name,

        date,

        start,

        end,

        priority,

        completed: false

    };

    tasks.push(task);

    saveData();

    this.reset();

    closeForm("taskForm");

    selectedDate = date;

    calendarDate = new Date(date + "T12:00:00");

    renderAll();

    toast("Task added successfully ☁️");

});


/* RENDER TASKS */

function renderTasks() {

    const list = document.getElementById("taskList");

    const heading = document.getElementById("selectedDateHeading");

    heading.textContent = "Tasks for " + selectedDate;

    list.innerHTML = "";

    const today = localDate();

    const dayTasks = tasks.filter(task => task.date === selectedDate);

    if (dayTasks.length === 0) {

        list.innerHTML = `<div class="empty-message">No tasks for this day ☁️</div>`;

    }

    dayTasks.forEach(task => {

        const delayed =
            !task.completed &&
            task.date < today;

        if (delayed) {

            task.priority = "rain";

        }

        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {

            card.classList.add("completed");

        }

        const name = document.createElement("span");

        name.className = "task-name";

        name.textContent = task.name;

        const cloud = document.createElement("span");

        cloud.className = "cloud";

        cloud.textContent = clouds[task.priority];

        const actions = document.createElement("div");

        actions.className = "task-actions";

        const complete = document.createElement("button");

        complete.textContent = task.completed ? "↩️" : "✓";

        complete.title = task.completed ? "Undo completion" : "Complete task";

        complete.onclick = () => {

            task.completed = !task.completed;

            saveData();

            renderAll();

        };

        const edit = document.createElement("button");

        edit.textContent = "✏️";

        edit.onclick = () => editTask(task.id);

        const remove = document.createElement("button");

        remove.textContent = "🗑️";

        remove.onclick = () => deleteTask(task.id);

        actions.append(complete, edit, remove);

        card.append(cloud, name, actions);

        list.appendChild(card);

    });

}


function deleteTask(id) {

    if (!confirm("Delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);

    saveData();

    renderAll();

    toast("Task deleted.");

}


function editTask(id) {

    const task = tasks.find(task => task.id === id);

    const newName = prompt("Edit task name:", task.name);

    if (newName === null) return;

    if (!newName.trim()) {

        toast("Task name cannot be empty.");

        return;

    }

    task.name = newName.trim();

    saveData();

    renderAll();

}


/* CALENDAR */

function renderCalendar() {

    const year = calendarDate.getFullYear();

    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    document.getElementById("monthYear").textContent =

        calendarDate.toLocaleDateString("en-IN", {

            month: "long",

            year: "numeric"

        });

    const container = document.getElementById("calendarDays");

    container.innerHTML = "";

    for (let i = 0; i < firstDay; i++) {

        container.appendChild(document.createElement("div"));

    }

    for (let day = 1; day <= totalDays; day++) {

        const date = new Date(year, month, day);

        const formatted = localDate(date);

        const element = document.createElement("div");

        element.className = "calendar-day";

        element.textContent = day;

        if (formatted === localDate()) {

            element.classList.add("today");

        }

        if (formatted === selectedDate) {

            element.classList.add("selected");

        }

        if (tasks.some(task => task.date === formatted)) {

            element.classList.add("has-task");

        }

        element.onclick = () => {

            selectedDate = formatted;

            renderAll();

        };

        container.appendChild(element);

    }

}


document.getElementById("prevMonth").onclick = () => {

    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderAll();

};


document.getElementById("nextMonth").onclick = () => {

    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderAll();

};


/* LOVED ONES */

document.getElementById("addLovedForm").addEventListener("submit", function(e) {

    e.preventDefault();

    loved.push({

        id: Date.now(),

        name: document.getElementById("lovedName").value.trim(),

        message: document.getElementById("lovedMessage").value.trim(),

        date: document.getElementById("lovedDate").value,

        time: document.getElementById("lovedTime").value,

        hours: Number(document.getElementById("lovedHours").value)

    });

    saveData();

    this.reset();

    closeForm("lovedForm");

    renderAll();

    toast("Reminder saved 💗");

});


/* BIRTHDAYS */

document.getElementById("addBirthdayForm").addEventListener("submit", function(e) {

    e.preventDefault();

    birthdays.push({

        id: Date.now(),

        name: document.getElementById("birthdayName").value.trim(),

        date: document.getElementById("birthdayDate").value,

        before: Number(document.getElementById("birthdayBefore").value)

    });

    saveData();

    this.reset();

    closeForm("birthdayForm");

    renderAll();

    toast("Birthday saved 🎂");

});


/* ANNIVERSARIES */

document.getElementById("addAnniversaryForm").addEventListener("submit", function(e) {

    e.preventDefault();

    anniversaries.push({

        id: Date.now(),

        name: document.getElementById("anniversaryName").value.trim(),

        date: document.getElementById("anniversaryDate").value,

        before: Number(document.getElementById("anniversaryBefore").value)

    });

    saveData();

    this.reset();

    closeForm("anniversaryForm");

    renderAll();

    toast("Anniversary saved 💍");

});


/* MEETINGS */

document.getElementById("addMeetingForm").addEventListener("submit", function(e) {

    e.preventDefault();

    meetings.push({

        id: Date.now(),

        name: document.getElementById("meetingName").value.trim(),

        date: document.getElementById("meetingDate").value,

        time: document.getElementById("meetingTime").value,

        end: document.getElementById("meetingEnd").value,

        description: document.getElementById("meetingDescription").value.trim(),

        before: Number(document.getElementById("meetingBefore").value)

    });

    saveData();

    this.reset();

    closeForm("meetingForm");

    renderAll();

    toast("Meeting scheduled 📅");

});


/* GENERIC REMINDER DISPLAY */

function displayReminders(id, data, emoji, type) {

    const container = document.getElementById(id);

    container.innerHTML = "";

    if (!data.length) {

        container.innerHTML =
            `<div class="empty-message">Nothing here yet ${emoji}</div>`;

        return;

    }

    data.forEach(item => {

        const card = document.createElement("div");

        card.className = "reminder-card";

        const content = document.createElement("div");

        content.style.flex = "1";

        const title = document.createElement("h3");

        title.textContent = emoji + " " + item.name;

        title.style.fontSize = "15px";

        const description = document.createElement("p");

        description.style.fontSize = "12px";

        description.style.color = "var(--muted)";

        let detail = item.date;

        if (item.message) detail += " • " + item.message;

        if (item.description) detail += " • " + item.description;

        if (item.time) detail += " • " + item.time;

        description.textContent = detail;

        content.append(title, description);

        const remove = document.createElement("button");

        remove.textContent = "🗑️";

        remove.onclick = () => {

            if (!confirm("Delete this reminder?")) return;

            if (type === "loved") loved = loved.filter(x => x.id !== item.id);

            if (type === "birthday") birthdays = birthdays.filter(x => x.id !== item.id);

            if (type === "anniversary") anniversaries = anniversaries.filter(x => x.id !== item.id);

            if (type === "meeting") meetings = meetings.filter(x => x.id !== item.id);

            saveData();

            renderAll();

        };

        card.append(content, remove);

        container.appendChild(card);

    });

}


/* DASHBOARD TASKS */

function renderDashboard() {

    const today = localDate();

    const todayTasks = tasks.filter(task => task.date === today);

    const container = document.getElementById("dashboardTasks");

    container.innerHTML = "";

    if (!todayTasks.length) {

        container.innerHTML =
            `<div class="empty-message">Your day is looking peaceful ☁️</div>`;

    }

    todayTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";

        const cloud = document.createElement("span");

        cloud.textContent = clouds[task.priority];

        const name = document.createElement("span");

        name.className = "task-name";

        name.textContent = task.name;

        card.append(cloud, name);

        container.appendChild(card);

    });

    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("completedTasks").textContent =

        tasks.filter(task => task.completed).length;

    document.getElementById("pendingTasks").textContent =

        tasks.filter(task => !task.completed).length;

    const upcoming = document.getElementById("upcomingReminders");

    upcoming.innerHTML = "";

    const items = [

        ...loved.map(x => ({...x, category: "💗 Loved one"})),

        ...birthdays.map(x => ({...x, category: "🎂 Birthday"})),

        ...anniversaries.map(x => ({...x, category: "💍 Anniversary"})),

        ...meetings.map(x => ({...x, category: "📅 Meeting"}))

    ];

    items.sort((a, b) => a.date.localeCompare(b.date));

    items.slice(0, 5).forEach(item => {

        const card = document.createElement("div");

        card.className = "reminder-card";

        const name = document.createElement("span");

        name.style.flex = "1";

        name.textContent = item.category + " — " + item.name;

        const date = document.createElement("small");

        date.textContent = item.date;

        card.append(name, date);

        upcoming.appendChild(card);

    });

    if (!items.length) {

        upcoming.innerHTML =
            `<div class="empty-message">Your special reminders will appear here 💗</div>`;

    }

}


/* RENDER EVERYTHING */

function renderAll() {

    renderCalendar();

    renderTasks();

    renderDashboard();

    displayReminders("lovedList", loved, "💗", "loved");

    displayReminders("birthdayList", birthdays, "🎂", "birthday");

    displayReminders("anniversaryList", anniversaries, "💍", "anniversary");

    displayReminders("meetingList", meetings, "📅", "meeting");

}


/* THEME SELECTOR */

const themeSelect = document.getElementById("themeSelect");

themeSelect.addEventListener("change", function() {

    document.body.classList.remove("dark", "lovely");

    if (this.value === "dark") {

        document.body.classList.add("dark");

    }

    if (this.value === "lovely") {

        document.body.classList.add("lovely");

    }

    localStorage.setItem("rm_theme", this.value);

});


/* FONT SELECTOR */

const fontSelect = document.getElementById("fontSelect");

fontSelect.addEventListener("change", function() {

    document.body.classList.toggle(
        "calligraphy",
        this.value === "calligraphy"
    );

    localStorage.setItem("rm_font", this.value);

});


/* LOAD SETTINGS */

const savedTheme = localStorage.getItem("rm_theme") || "light";

themeSelect.value = savedTheme;

document.body.classList.toggle("dark", savedTheme === "dark");

document.body.classList.toggle("lovely", savedTheme === "lovely");


const savedFont = localStorage.getItem("rm_font") || "arial";

fontSelect.value = savedFont;

document.body.classList.toggle("calligraphy", savedFont === "calligraphy");


/* NOTIFICATIONS */

document.getElementById("notificationBtn").onclick = async () => {

    if (!("Notification" in window)) {

        toast("Notifications are not supported by this browser.");

        return;

    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {

        toast("Notifications enabled 🔔");

    } else {

        toast("Please allow notifications in browser settings.");

    }

};


/* REMINDER CHECKER */

const notified = new Set();


function getNextAnnualDate(dateString) {

    const [, month, day] = dateString.split("-").map(Number);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    let year = today.getFullYear();

    let next = new Date(year, month - 1, day);

    if (next < today) {

        year++;

        next = new Date(year, month - 1, day);

    }

    return next;

}


function notify(message, key) {

    if (notified.has(key)) return;

    notified.add(key);

    if ("Notification" in window &&
        Notification.permission === "granted") {

        new Notification("Remember Me ☁️", {

            body: message,

            icon: "icon.png"

        });

    } else {

        toast(message);

    }

}


function checkReminders() {

    const now = new Date();

    const today = localDate();

    const currentTime = now.getHours() * 60 + now.getMinutes();

    loved.forEach(item => {

        const reminderDate = new Date(
            item.date + "T" + item.time + ":00"
        );

        reminderDate.setHours(
            reminderDate.getHours() - item.hours
        );

        if (localDate(reminderDate) === today &&
            reminderDate.getHours() * 60 + reminderDate.getMinutes() === currentTime) {

            notify(
                `Remember ${item.name}: ${item.message}`,
                "loved-" + item.id + "-" + today
            );

        }

    });


    birthdays.forEach(item => {

        const next = getNextAnnualDate(item.date);

        const reminder = new Date(next);

        reminder.setDate(reminder.getDate() - item.before);

        if (localDate(reminder) === today &&
            now.getHours() === 9 &&
            now.getMinutes() === 0) {

            notify(
                `${item.name}'s birthday is coming up! 🎂`,
                "birthday-" + item.id + "-" + today
            );

        }

    });


    anniversaries.forEach(item => {

        const next = getNextAnnualDate(item.date);

        const reminder = new Date(next);

        reminder.setDate(reminder.getDate() - item.before);

        if (localDate(reminder) === today &&
            now.getHours() === 9 &&
            now.getMinutes() === 0) {

            notify(
                `${item.name}'s anniversary is coming up! 💗`,
                "anniversary-" + item.id + "-" + today
            );

        }

    });


    meetings.forEach(item => {

        const meetingDate = new Date(
            item.date + "T" + item.time + ":00"
        );

        const reminder = new Date(
            meetingDate.getTime() - item.before * 60000
        );

        if (localDate(reminder) === today &&
            reminder.getHours() === now.getHours() &&
            reminder.getMinutes() === now.getMinutes()) {

            notify(
                `Upcoming meeting: ${item.name}`,
                "meeting-" + item.id + "-" + today
            );

        }

    });

}


setInterval(checkReminders, 30000);


/* PWA INSTALLATION */

let deferredPrompt;

window.addEventListener("beforeinstallprompt", event => {

    event.preventDefault();

    deferredPrompt = event;

    document.getElementById("installBtn").hidden = false;

});


document.getElementById("installBtn").onclick = async () => {

    if (!deferredPrompt) {

        toast("Use your browser menu to install this app.");

        return;

    }

    deferredPrompt.prompt();

    await deferredPrompt.userChoice;

    deferredPrompt = null;

};


/* SERVICE WORKER */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("sw.js")

            .catch(error => {

                console.log("Service worker error:", error);

            });

    });

}


/* INITIALISE */

renderAll();

checkReminders();