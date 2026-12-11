
/* =====================================
   CAMPUSSYNC - JAVASCRIPT
   Interactive features and API integration
===================================== */

// Wait until the HTML document is fully loaded
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // TASK MANAGEMENT
    // =====================================

    const taskForm = document.getElementById("taskForm");
    const taskInput = document.getElementById("taskInput");
    const taskList = document.getElementById("taskList");

    // Load saved tasks from the browser
    let tasks = JSON.parse(localStorage.getItem("campusSyncTasks")) || [];

    // Save tasks to local storage
    function saveTasks() {
        localStorage.setItem("campusSyncTasks", JSON.stringify(tasks));
    }

    // Display tasks on the page
    function renderTasks() {
        if (!taskList) return;

        taskList.innerHTML = "";

        tasks.forEach((task, index) => {
            const item = document.createElement("li");
            item.className = "list-group-item d-flex justify-content-between align-items-center gap-2";

            const taskName = document.createElement("span");
            taskName.textContent = task.name;

            if (task.completed) {
                taskName.style.textDecoration = "line-through";
                taskName.classList.add("text-muted");
            }

            const actions = document.createElement("div");
            actions.className = "d-flex gap-2";

            const completeButton = document.createElement("button");
            completeButton.type = "button";
            completeButton.className = "btn btn-sm btn-outline-success";
            completeButton.textContent = task.completed ? "Undo" : "Complete";
            completeButton.setAttribute(
                "aria-label",
                task.completed ? "Mark task as pending" : "Mark task as completed"
            );

            completeButton.addEventListener("click", () => {
                tasks[index].completed = !tasks[index].completed;
                saveTasks();
                renderTasks();
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "btn btn-sm btn-outline-danger";
            deleteButton.textContent = "Delete";
            deleteButton.setAttribute("aria-label", "Delete " + task.name);

            deleteButton.addEventListener("click", () => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });

            actions.append(completeButton, deleteButton);
            item.append(taskName, actions);
            taskList.appendChild(item);
        });

        updatePendingCount();
    }

    // Update pending task counter on the dashboard
    function updatePendingCount() {
        const pendingCount = document.getElementById("pendingCount");

        if (pendingCount) {
            pendingCount.textContent = tasks.filter(
                task => !task.completed
            ).length;
        }
    }

    // Add a new task when the form is submitted
    if (taskForm && taskInput && taskList) {
        taskForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const taskName = taskInput.value.trim();

            if (!taskName) return;

            tasks.push({
                name: taskName,
                completed: false
            });

            saveTasks();
            renderTasks();
            taskForm.reset();
            taskInput.focus();
        });

        renderTasks();
    } else {
        updatePendingCount();
    }

    // =====================================
    // EXTERNAL API INTEGRATION
    // =====================================

    const loadApiButton = document.getElementById("loadApiTasks");
    const apiLoading = document.getElementById("apiLoading");
    const apiTaskList = document.getElementById("apiTaskList");

    if (loadApiButton && apiTaskList) {
        loadApiButton.addEventListener("click", async () => {

            apiLoading.textContent = "Loading tasks...";
            apiTaskList.innerHTML = "";
            loadApiButton.disabled = true;

            try {
                // Fetch sample academic tasks from JSONPlaceholder
                const response = await fetch(
                    "https://jsonplaceholder.typicode.com/todos?_limit=5"
                );

                if (!response.ok) {
                    throw new Error("Unable to retrieve API data.");
                }

                const data = await response.json();

                data.forEach((task) => {
                    const item = document.createElement("li");
                    item.className = "list-group-item";

                    item.textContent =
                        task.title + (task.completed ? " (Completed)" : " (Pending)");

                    apiTaskList.appendChild(item);
                });

                apiLoading.textContent = "Successfully loaded tasks from the external API.";

            } catch (error) {
                apiLoading.textContent =
                    "Error loading tasks. Please check your internet connection and try again.";

                console.error("API Error:", error);

            } finally {
                loadApiButton.disabled = false;
            }
        });
    }

    // =====================================
    // SYLLABUS FORM VALIDATION
    // =====================================

    const syllabusForm = document.getElementById("syllabusForm");
    const syllabusFile = document.getElementById("syllabusFile");
    const uploadMessage = document.getElementById("uploadMessage");

    if (syllabusForm && syllabusFile && uploadMessage) {
        syllabusForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const file = syllabusFile.files[0];

            if (!file) {
                uploadMessage.textContent = "Please select a document first.";
                uploadMessage.className = "mt-3 text-danger";
                return;
            }

            const allowedExtensions = ["pdf", "doc", "docx"];
            const extension = file.name.split(".").pop().toLowerCase();

            if (!allowedExtensions.includes(extension)) {
                uploadMessage.textContent =
                    "Invalid file type. Please upload a PDF or Word document.";

                uploadMessage.className = "mt-3 text-danger";
                return;
            }

            // This validates the file locally; it does not upload it to a server.
            uploadMessage.textContent =
                file.name + " selected successfully. Server upload is not configured.";

            uploadMessage.className = "mt-3 text-success";
        });
    }

    // =====================================
    // CALENDAR INTERACTIVITY
    // =====================================

    const calendarDates = document.querySelectorAll(".calendar-date");

    calendarDates.forEach((date) => {
        date.setAttribute("tabindex", "0");
        date.setAttribute("role", "button");

        function selectDate() {
            if (date.classList.contains("muted")) return;

            calendarDates.forEach(day => {
                day.classList.remove("highlighted");
            });

            date.classList.add("highlighted");
        }

        date.addEventListener("click", selectDate);

        date.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectDate();
            }
        });
    });

});