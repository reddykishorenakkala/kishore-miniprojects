// ===== Global Variables =====
let tasks = JSON.parse(localStorage.getItem('kanbanTasks')) || [];
let currentEditingTaskId = null;
let draggedElement = null;

// ===== DOM Elements =====
const taskModal = document.getElementById('taskModal');
const taskForm = document.getElementById('taskForm');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const modalTitle = document.getElementById('modalTitle');
const submitBtn = document.getElementById('submitBtn');

const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskPriority = document.getElementById('taskPriority');
const taskDueDate = document.getElementById('taskDueDate');
const taskTags = document.getElementById('taskTags');
const taskAssignee = document.getElementById('taskAssignee');

const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const addTaskBtns = document.querySelectorAll('.add-task-btn');

const darkModeToggle = document.getElementById('darkModeToggle');
const clearAllBtn = document.getElementById('clearAllBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

const toast = document.getElementById('toast');

// Task containers
const todoTasks = document.getElementById('todoTasks');
const inProgressTasks = document.getElementById('inProgressTasks');
const doneTasks = document.getElementById('doneTasks');

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    renderAllTasks();
    updateStatistics();
    setupEventListeners();
    loadDarkMode();
}

// ===== Event Listeners Setup =====
function setupEventListeners() {
    // Modal controls
    addTaskBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const column = e.currentTarget.dataset.column;
            openModal('add', column);
        });
    });

    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    taskForm.addEventListener('submit', handleFormSubmit);

    // Close modal on outside click
    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) closeModal();
    });

    // Search functionality
    searchInput.addEventListener('input', handleSearch);

    // Filter functionality
    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });

    // Dark mode toggle
    darkModeToggle.addEventListener('click', toggleDarkMode);

    // Clear all tasks
    clearAllBtn.addEventListener('click', clearAllTasks);

    // Export/Import
    exportBtn.addEventListener('click', exportTasks);
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', importTasks);

    // Setup drag and drop for all containers
    setupDragAndDrop();
}

// ===== Task CRUD Operations =====
function createTask(taskData) {
    const task = {
        id: Date.now().toString(),
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        tags: taskData.tags ? taskData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        assignee: taskData.assignee,
        status: taskData.status || 'todo',
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    renderTask(task);
    updateStatistics();
    showToast('Task created successfully!');
}

function updateTask(taskId, taskData) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            title: taskData.title,
            description: taskData.description,
            priority: taskData.priority,
            dueDate: taskData.dueDate,
            tags: taskData.tags ? taskData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
            assignee: taskData.assignee,
            updatedAt: new Date().toISOString()
        };
        saveTasks();
        renderAllTasks();
        updateStatistics();
        showToast('Task updated successfully!');
    }
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderAllTasks();
        updateStatistics();
        showToast('Task deleted successfully!', 'danger');
    }
}

function moveTask(taskId, newStatus) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        saveTasks();
        updateStatistics();
    }
}

// ===== Rendering Functions =====
function renderAllTasks() {
    // Clear all containers
    todoTasks.innerHTML = '';
    inProgressTasks.innerHTML = '';
    doneTasks.innerHTML = '';

    // Filter tasks based on current search and filter
    const filteredTasks = getFilteredTasks();

    // Render tasks in their respective columns
    filteredTasks.forEach(task => {
        renderTask(task);
    });

    // Show empty state if no tasks
    showEmptyStates();
}

function renderTask(task) {
    const taskCard = createTaskCard(task);
    const container = getContainerByStatus(task.status);
    container.appendChild(taskCard);
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.taskId = task.id;

    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const isOverdue = dueDate && dueDate < new Date() && task.status !== 'done';

    card.innerHTML = `
        <div class="task-header">
            <h3 class="task-title">${escapeHtml(task.title)}</h3>
            <div class="task-actions">
                <button class="task-action-btn edit" onclick="editTask('${task.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-action-btn delete" onclick="deleteTask('${task.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
        <div class="task-meta">
            <div class="task-priority ${task.priority}">
                <i class="fas fa-flag"></i>
                ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
            </div>
            ${task.dueDate ? `
                <div class="task-due-date ${isOverdue ? 'overdue' : ''}">
                    <i class="fas fa-calendar-alt"></i>
                    ${formatDate(task.dueDate)}
                    ${isOverdue ? '<i class="fas fa-exclamation-triangle"></i>' : ''}
                </div>
            ` : ''}
            ${task.tags.length > 0 ? `
                <div class="task-tags">
                    ${task.tags.map(tag => `<span class="task-tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
            ${task.assignee ? `
                <div class="task-assignee">
                    <div class="assignee-avatar">${getInitials(task.assignee)}</div>
                    <span>${escapeHtml(task.assignee)}</span>
                </div>
            ` : ''}
        </div>
    `;

    // Add drag and drop event listeners
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    return card;
}

// ===== Modal Functions =====
function openModal(mode = 'add', column = 'todo') {
    currentEditingTaskId = null;
    taskForm.reset();
    
    if (mode === 'add') {
        modalTitle.textContent = 'Add New Task';
        submitBtn.textContent = 'Add Task';
        taskForm.dataset.status = column;
    }
    
    taskModal.classList.add('active');
    taskTitle.focus();
}

function closeModal() {
    taskModal.classList.remove('active');
    taskForm.reset();
    currentEditingTaskId = null;
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    currentEditingTaskId = taskId;
    modalTitle.textContent = 'Edit Task';
    submitBtn.textContent = 'Update Task';

    taskTitle.value = task.title;
    taskDescription.value = task.description || '';
    taskPriority.value = task.priority;
    taskDueDate.value = task.dueDate || '';
    taskTags.value = task.tags.join(', ');
    taskAssignee.value = task.assignee || '';

    taskModal.classList.add('active');
}

function handleFormSubmit(e) {
    e.preventDefault();

    const taskData = {
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        priority: taskPriority.value,
        dueDate: taskDueDate.value,
        tags: taskTags.value,
        assignee: taskAssignee.value.trim()
    };

    if (currentEditingTaskId) {
        updateTask(currentEditingTaskId, taskData);
    } else {
        taskData.status = taskForm.dataset.status || 'todo';
        createTask(taskData);
    }

    closeModal();
}

// ===== Drag and Drop =====
function setupDragAndDrop() {
    const containers = [todoTasks, inProgressTasks, doneTasks];

    containers.forEach(container => {
        container.addEventListener('dragover', handleDragOver);
        container.addEventListener('drop', handleDrop);
        container.addEventListener('dragenter', handleDragEnter);
        container.addEventListener('dragleave', handleDragLeave);
    });
}

function handleDragStart(e) {
    draggedElement = e.currentTarget;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
}

function handleDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    draggedElement = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    if (e.target.classList.contains('tasks-container')) {
        e.target.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    if (e.target.classList.contains('tasks-container')) {
        e.target.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.stopPropagation();
    e.preventDefault();

    const container = e.currentTarget;
    container.classList.remove('drag-over');

    if (draggedElement) {
        const taskId = draggedElement.dataset.taskId;
        const newStatus = container.dataset.column;
        
        moveTask(taskId, newStatus);
        container.appendChild(draggedElement);
        showToast(`Task moved to ${getStatusLabel(newStatus)}!`);
    }

    return false;
}

// ===== Search and Filter =====
function handleSearch(e) {
    renderAllTasks();
}

function handleFilter(e) {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    renderAllTasks();
}

function getFilteredTasks() {
    let filteredTasks = [...tasks];

    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task => {
            return task.title.toLowerCase().includes(searchTerm) ||
                   (task.description && task.description.toLowerCase().includes(searchTerm)) ||
                   task.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
                   (task.assignee && task.assignee.toLowerCase().includes(searchTerm));
        });
    }

    // Apply priority filter
    const activeFilter = document.querySelector('.filter-btn.active');
    if (activeFilter) {
        const filterValue = activeFilter.dataset.filter;
        if (filterValue !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.priority === filterValue);
        }
    }

    return filteredTasks;
}

// ===== Statistics =====
function updateStatistics() {
    const todoCount = tasks.filter(t => t.status === 'todo').length;
    const inProgressCount = tasks.filter(t => t.status === 'inprogress').length;
    const doneCount = tasks.filter(t => t.status === 'done').length;
    const totalCount = tasks.length;

    document.getElementById('todoCount').textContent = todoCount;
    document.getElementById('inProgressCount').textContent = inProgressCount;
    document.getElementById('doneCount').textContent = doneCount;
    document.getElementById('totalCount').textContent = totalCount;

    document.getElementById('todoCountBadge').textContent = todoCount;
    document.getElementById('inProgressCountBadge').textContent = inProgressCount;
    document.getElementById('doneCountBadge').textContent = doneCount;
}

// ===== Dark Mode =====
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    
    const icon = darkModeToggle.querySelector('i');
    icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    
    showToast(`${isDark ? 'Dark' : 'Light'} mode enabled!`);
}

function loadDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        const icon = darkModeToggle.querySelector('i');
        icon.className = 'fas fa-sun';
    }
}

// ===== Import/Export =====
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kanban-board-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Tasks exported successfully!');
}

function importTasks(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedTasks = JSON.parse(event.target.result);
            if (Array.isArray(importedTasks)) {
                if (confirm('This will replace all existing tasks. Continue?')) {
                    tasks = importedTasks;
                    saveTasks();
                    renderAllTasks();
                    updateStatistics();
                    showToast('Tasks imported successfully!');
                }
            } else {
                showToast('Invalid file format!', 'danger');
            }
        } catch (error) {
            showToast('Error importing tasks!', 'danger');
            console.error('Import error:', error);
        }
    };
    reader.readAsText(file);
    importFile.value = '';
}

function clearAllTasks() {
    if (confirm('Are you sure you want to delete all tasks? This cannot be undone!')) {
        tasks = [];
        saveTasks();
        renderAllTasks();
        updateStatistics();
        showToast('All tasks cleared!', 'danger');
    }
}

// ===== Local Storage =====
function saveTasks() {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
}

// ===== Helper Functions =====
function getContainerByStatus(status) {
    switch (status) {
        case 'todo': return todoTasks;
        case 'inprogress': return inProgressTasks;
        case 'done': return doneTasks;
        default: return todoTasks;
    }
}

function getStatusLabel(status) {
    switch (status) {
        case 'todo': return 'To Do';
        case 'inprogress': return 'In Progress';
        case 'done': return 'Done';
        default: return 'To Do';
    }
}

function showEmptyStates() {
    const containers = [
        { element: todoTasks, status: 'todo' },
        { element: inProgressTasks, status: 'inprogress' },
        { element: doneTasks, status: 'done' }
    ];

    containers.forEach(({ element, status }) => {
        if (element.children.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-inbox"></i>
                <p>No tasks yet. Click + to add one!</p>
            `;
            element.appendChild(emptyState);
        }
    });
}

function showToast(message, type = 'success') {
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = toast.querySelector('i');
    
    toastMessage.textContent = message;
    
    // Update icon and color based on type
    if (type === 'danger') {
        toastIcon.className = 'fas fa-exclamation-circle';
        toast.style.background = 'var(--danger-color)';
    } else {
        toastIcon.className = 'fas fa-check-circle';
        toast.style.background = 'var(--success-color)';
    }
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ===== Keyboard Shortcuts =====
document.addEventListener('keydown', (e) => {
    // Escape to close modal
    if (e.key === 'Escape' && taskModal.classList.contains('active')) {
        closeModal();
    }
    
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // Ctrl/Cmd + N to add new task
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        openModal('add', 'todo');
    }
});

// ===== Auto-save indicator =====
let saveTimeout;
function autoSave() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        saveTasks();
    }, 500);
}

// Add some demo tasks on first load
if (tasks.length === 0) {
    const demoTasks = [
        {
            id: Date.now().toString() + '1',
            title: 'Welcome to Kanban Board! 🎉',
            description: 'Drag and drop tasks between columns to organize your workflow.',
            priority: 'high',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            tags: ['tutorial', 'getting-started'],
            assignee: 'You',
            status: 'todo',
            createdAt: new Date().toISOString()
        },
        {
            id: Date.now().toString() + '2',
            title: 'Design Homepage UI',
            description: 'Create wireframes and mockups for the new homepage design.',
            priority: 'medium',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            tags: ['design', 'ui/ux'],
            assignee: 'Design Team',
            status: 'inprogress',
            createdAt: new Date().toISOString()
        },
        {
            id: Date.now().toString() + '3',
            title: 'Setup Project Repository',
            description: 'Initialize Git repository and configure CI/CD pipeline.',
            priority: 'low',
            dueDate: '',
            tags: ['devops', 'setup'],
            assignee: 'Dev Team',
            status: 'done',
            createdAt: new Date().toISOString()
        }
    ];
    
    tasks = demoTasks;
    saveTasks();
}

console.log('%c🎯 Kanban Board Loaded Successfully! ', 'background: #6366f1; color: white; padding: 10px; border-radius: 5px; font-size: 14px; font-weight: bold;');
console.log('%cKeyboard Shortcuts:', 'color: #6366f1; font-size: 12px; font-weight: bold;');
console.log('Ctrl/Cmd + K - Focus search');
console.log('Ctrl/Cmd + N - Add new task');
console.log('Escape - Close modal');
