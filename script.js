
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const pendingList = document.getElementById("pendingList");
const completedList = document.getElementById("completedList");
const error = document.getElementById("error");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        error.textContent = "Please enter a task!";
        return;
    }

    tasks.push({
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: text,
        completed: false,
        addedAt: new Date().toLocaleString(),
        completedAt: ""
    });

    taskInput.value = "";
    error.textContent = "";

    saveTasks();
    displayTasks();
}

function displayTasks() {
    pendingList.innerHTML = "";
    completedList.innerHTML = "";

    const pending = tasks.filter(task => !task.completed);
    const completed = tasks.filter(task => task.completed);

    document.getElementById("pendingCount").textContent =
        pending.length + " pending";

    document.getElementById("completedCount").textContent =
        completed.length + " completed";

    document.getElementById("pendingEmpty").style.display =
        pending.length ? "none" : "block";

    document.getElementById("completedEmpty").style.display =
        completed.length ? "none" : "block";

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task";

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("p");
        name.textContent = task.text;

        const time = document.createElement("small");
        time.textContent = "Added: " + task.addedAt;

        info.append(name, time);

        if (task.completedAt) {
            const doneTime = document.createElement("small");
            doneTime.textContent = "Completed: " + task.completedAt;
            info.appendChild(doneTime);
        }

        const actions = document.createElement("div");
        actions.className = "actions";

        const toggleBtn = document.createElement("button");
        toggleBtn.className = "complete";
        toggleBtn.textContent = task.completed ? "Undo" : "Complete";
        toggleBtn.addEventListener("click", () => toggleTask(task.id));

        const editBtn = document.createElement("button");
        editBtn.className = "edit";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.append(toggleBtn, editBtn, deleteBtn);
        li.append(info, actions);

        if (task.completed) {
            completedList.appendChild(li);
        } else {
            pendingList.appendChild(li);
        }
    });
}

function toggleTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.completed = !task.completed;
    task.completedAt = task.completed
        ? new Date().toLocaleString()
        : "";

    saveTasks();
    displayTasks();
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const info = Array.from(
        document.querySelectorAll(".task-info")
    );

    const taskElement = info.find(element =>
        element.querySelector("p").textContent === task.text
    );

    if (!taskElement) return;

    const input = document.createElement("input");
    input.type = "text";
    input.value = task.text;
    input.setAttribute("aria-label", "Edit task");

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";
    saveBtn.className = "complete";

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.className = "delete";

    const actions = taskElement.parentElement.querySelector(".actions");
    const oldActions = actions.innerHTML;

    taskElement.innerHTML = "";
    taskElement.appendChild(input);
    actions.replaceChildren(saveBtn, cancelBtn);

    saveBtn.addEventListener("click", () => {
        const newText = input.value.trim();

        if (newText === "") {
            alert("Task cannot be empty!");
            return;
        }

        task.text = newText;
        saveTasks();
        displayTasks();
    });

    cancelBtn.addEventListener("click", () => {
        displayTasks();
    });

    input.addEventListener("keydown", event => {
        if (event.key === "Enter") saveBtn.click();
        if (event.key === "Escape") cancelBtn.click();
    });

    input.focus();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
});

displayTasks();
