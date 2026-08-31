// API Base URL
const API_BASE = '/tasks';

// State
let tasks = [];
let activeFilter = 'all';

// DOM Elements
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskCompletedCheckbox = document.getElementById('task-completed');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const consoleLogs = document.getElementById('console-logs');
const btnClearLogs = document.getElementById('btn-clear-logs');
const btnFetchAll = document.getElementById('btn-fetch-all');
const btnTest404 = document.getElementById('btn-test-404');

// Modal Elements
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editTaskId = document.getElementById('edit-task-id');
const editTaskTitle = document.getElementById('edit-task-title');
const editTaskCompleted = document.getElementById('edit-task-completed');
const btnCancelEdit = document.getElementById('btn-cancel-edit');

// Filter Elements
const filterPills = document.querySelectorAll('.filter-pills .pill');
const countAll = document.getElementById('count-all');
const countPending = document.getElementById('count-pending');
const countDone = document.getElementById('count-done');

// Helper: Add Console Log
function logActivity(message, type = 'info') {
    const time = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = `[${time}] ${message}`;
    consoleLogs.prepend(entry);
}

// 1. Fetch All Tasks (GET /tasks)
async function fetchTasks() {
    try {
        logActivity('GET /tasks ...', 'info');
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        tasks = data;
        renderTasks();
        logActivity(`GET /tasks -> 200 OK (${tasks.length} tasks)`, 'success');
    } catch (err) {
        logActivity(`GET /tasks Error: ${err.message}`, 'error');
    }
}

// 2. Create Task (POST /tasks)
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = taskTitleInput.value.trim();
    if (!title) return;

    const completed = taskCompletedCheckbox.checked;

    try {
        logActivity(`POST /tasks { title: "${title}", completed: ${completed} }`, 'info');
        const res = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, completed })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

        logActivity(`POST /tasks -> 201 Created (ID: ${data.task.id})`, 'success');
        taskTitleInput.value = '';
        taskCompletedCheckbox.checked = false;
        
        // Refresh list
        await fetchTasks();
    } catch (err) {
        logActivity(`POST /tasks Error: ${err.message}`, 'error');
    }
});

// 3. Update Task (PUT /tasks/:id)
editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = editTaskId.value;
    const title = editTaskTitle.value.trim();
    const completed = editTaskCompleted.checked;

    try {
        logActivity(`PUT /tasks/${id} { title: "${title}", completed: ${completed} }`, 'info');
        const res = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, completed })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

        logActivity(`PUT /tasks/${id} -> 200 OK`, 'success');
        closeEditModal();
        await fetchTasks();
    } catch (err) {
        logActivity(`PUT /tasks/${id} Error: ${err.message}`, 'error');
    }
});

// Toggle Task Completion Quick Action (PUT /tasks/:id)
async function toggleTask(id, currentStatus, currentTitle) {
    try {
        const newStatus = !currentStatus;
        logActivity(`PUT /tasks/${id} (toggle completed: ${newStatus})`, 'info');
        const res = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: currentTitle, completed: newStatus })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

        logActivity(`PUT /tasks/${id} -> 200 OK`, 'success');
        await fetchTasks();
    } catch (err) {
        logActivity(`PUT /tasks/${id} Error: ${err.message}`, 'error');
    }
}

// 4. Delete Task (DELETE /tasks/:id)
async function deleteTask(id) {
    if (!confirm(`Are you sure you want to delete Task #${id}?`)) return;

    try {
        logActivity(`DELETE /tasks/${id} ...`, 'warning');
        const res = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

        logActivity(`DELETE /tasks/${id} -> 200 OK (${data.message})`, 'success');
        await fetchTasks();
    } catch (err) {
        logActivity(`DELETE /tasks/${id} Error: ${err.message}`, 'error');
    }
}

// Open / Close Modal
function openEditModal(task) {
    editTaskId.value = task.id;
    editTaskTitle.value = task.title;
    editTaskCompleted.checked = task.completed;
    editModal.classList.remove('hidden');
}

function closeEditModal() {
    editModal.classList.add('hidden');
}

btnCancelEdit.addEventListener('click', closeEditModal);

// Render Tasks
function renderTasks() {
    // Update count badges
    const all = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = all - completed;

    countAll.textContent = all;
    countPending.textContent = pending;
    countDone.textContent = completed;

    // Filter tasks
    const filteredTasks = tasks.filter(t => {
        if (activeFilter === 'pending') return !t.completed;
        if (activeFilter === 'completed') return t.completed;
        return true;
    });

    taskList.innerHTML = '';

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    filteredTasks.forEach(task => {
        const item = document.createElement('div');
        item.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        item.innerHTML = `
            <div class="task-left">
                <label class="checkbox-label">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                    <span class="custom-checkbox"></span>
                </label>
                <span class="task-id-badge">#${task.id}</span>
                <span class="task-title-text">${escapeHtml(task.title)}</span>
            </div>
            <div class="task-actions">
                <button class="icon-btn edit" title="Edit Task" data-edit-id="${task.id}">✏️ Edit</button>
                <button class="icon-btn delete" title="Delete Task" data-delete-id="${task.id}">🗑️ Delete</button>
            </div>
        `;

        // Checkbox toggle event
        const checkbox = item.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTask(task.id, task.completed, task.title));

        // Edit button
        const editBtn = item.querySelector('.icon-btn.edit');
        editBtn.addEventListener('click', () => openEditModal(task));

        // Delete button
        const deleteBtn = item.querySelector('.icon-btn.delete');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        taskList.appendChild(item);
    });
}

// Utility: Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Quick Test Actions
btnFetchAll.addEventListener('click', fetchTasks);

btnTest404.addEventListener('click', async () => {
    try {
        logActivity('GET /tasks/nonexistent (testing 404)...', 'warning');
        const res = await fetch('/tasks/nonexistent');
        const data = await res.json();
        logActivity(`GET /tasks/nonexistent -> ${res.status} ${data.message || 'Route not found'}`, 'error');
    } catch (err) {
        logActivity(`Error testing 404: ${err.message}`, 'error');
    }
});

btnClearLogs.addEventListener('click', () => {
    consoleLogs.innerHTML = '<div class="log-entry info">Logs cleared.</div>';
});

// Filter Tabs
filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeFilter = pill.dataset.filter;
        renderTasks();
    });
});

// Initial Load
fetchTasks();
