// --- DOM Elements ---
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const titleError = document.getElementById('title-error');
const descError = document.getElementById('desc-error');

const taskContainer = document.getElementById('task-container');

const searchInput = document.getElementById('search-input');
const filterSelect = document.getElementById('filter-select');

const statTotal = document.getElementById('stat-total');
const statCompleted = document.getElementById('stat-completed');
const statPending = document.getElementById('stat-pending');

const themeToggle = document.getElementById('theme-toggle');

// --- Memory State (Level 3 Bonus: Local Storage Persistence) ---
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// --- Initialize App Execution ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderTasks();
    
    // Wire UI Events
    taskForm.addEventListener('submit', handleAddTask);
    searchInput.addEventListener('input', renderTasks);
    filterSelect.addEventListener('change', renderTasks);
    themeToggle.addEventListener('click', toggleTheme);
});

// --- Dynamic Rendering & Filtering (Level 1 & 2 Bonus) ---
function renderTasks() {
    // Read Filter States
    const searchQuery = searchInput.value.toLowerCase().trim();
    const filterValue = filterSelect.value;

    // Filter Logic
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery) || 
                              task.description.toLowerCase().includes(searchQuery);
        
        const matchesFilter = filterValue === 'all' || 
                              (filterValue === 'completed' && task.completed) || 
                              (filterValue === 'pending' && !task.completed);

        return matchesSearch && matchesFilter;
    });

    // Clear list display markup
    taskContainer.innerHTML = '';

    if (filteredTasks.length === 0) {
        taskContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-light);">No tasks found.</p>';
    } else {
        filteredTasks.forEach(task => {
            const card = createTaskCardElement(task);
            taskContainer.appendChild(card);
        });
    }

    // Refresh dynamic statistics panel output
    updateStatistics();
}

// --- Dynamic Node Creation (DOM Manipulation) ---
function createTaskCardElement(task) {
    const card = document.createElement('div');
    card.classList.add('task-card');
    if (task.completed) {
        card.classList.add('completed');
    }

    // Inner Structures Injection
    card.innerHTML = `
        <div>
            <h3>${escapeHTML(task.title)}</h3>
            <span class="task-status-badge">${task.completed ? 'Completed' : 'Pending'}</span>
            <p>${escapeHTML(task.description)}</p>
        </div>
        <div class="task-actions">
            <button class="btn-card btn-complete" onclick="toggleTaskStatus(${task.id})">
                ${task.completed ? 'Undo' : 'Complete'}
            </button>
            <button class="btn-card btn-delete" onclick="deleteTask(${task.id})">Delete</button>
        </div>
    `;
    return card;
}

// --- Action Handlers ---
function handleAddTask(e) {
    e.preventDefault();

    const titleValue = taskTitleInput.value.trim();
    const descValue = taskDescInput.value.trim();
    
    // Explicit Validation Check Mechanics
    let isValid = true;

    if (!titleValue) {
        titleError.style.display = 'block';
        isValid = false;
    } else {
        titleError.style.display = 'none';
    }

    if (!descValue) {
        descError.style.display = 'block';
        isValid = false;
    } else {
        descError.style.display = 'none';
    }

    if (!isValid) return; // Halt if input metrics remain empty

    // Constructing Data Object Interface
    const newTask = {
        id: Date.now(),
        title: titleValue,
        description: descValue,
        completed: false
    };

    tasks.push(newTask);
    saveState();
    renderTasks();

    // Form cleanup sequence resets
    taskForm.reset();
}

function toggleTaskStatus(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveState();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveState();
    renderTasks();
}

// --- Dynamic Counters / Metrics Update ---
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statPending.textContent = pending;
}

// --- Local Storage Driver Storage Syncer ---
function saveState() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// --- Theme Toggler Utility Engine (Level 4 Bonus Feature) ---
function initTheme() {
    const activeTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', activeTheme);
    themeToggle.textContent = activeTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', targetTheme);
    localStorage.setItem('theme', targetTheme);
    themeToggle.textContent = targetTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// --- Anti-XSS Sanitization Helper Utility ---
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}