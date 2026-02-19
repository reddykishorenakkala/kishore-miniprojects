// ===== State Management =====
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let currentSort = 'date-desc';
let currentView = 'list';
let editingTaskId = null;
let deletingTaskId = null;

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    loadTheme();
    loadView();
    renderTasks();
    updateStats();
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Task form
    document.getElementById('taskForm').addEventListener('submit', handleAddTask);
    
    // Edit form
    document.getElementById('editForm').addEventListener('submit', handleEditTask);
    
    // Search
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });
    
    // Sort
    document.getElementById('sortSelect').addEventListener('change', handleSort);
    
    // Bulk actions
    document.getElementById('clearCompletedBtn').addEventListener('click', clearCompleted);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);
    
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // View toggle
    document.getElementById('viewToggle').addEventListener('click', toggleView);
    
    // Delete confirmation
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
}

// ===== Task Management =====
function handleAddTask(e) {
    e.preventDefault();
    
    const taskInput = document.getElementById('taskInput');
    const text = taskInput.value.trim();
    
    if (!text) return;
    
    const task = {
        id: generateId(),
        text: text,
        completed: false,
        priority: document.getElementById('taskPriority').value,
        category: document.getElementById('taskCategory').value,
        dueDate: document.getElementById('taskDueDate').value,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();
    
    // Reset form
    document.getElementById('taskForm').reset();
    taskInput.focus();
    
    showToast('Task added successfully!');
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
        
        if (task.completed) {
            showToast('Task completed! 🎉');
        } else {
            showToast('Task marked as active');
        }
    }
}

function openEditModal(id) {
    editingTaskId = id;
    const task = tasks.find(t => t.id === id);
    
    if (task) {
        document.getElementById('editTaskInput').value = task.text;
        document.getElementById('editTaskPriority').value = task.priority;
        document.getElementById('editTaskCategory').value = task.category;
        document.getElementById('editTaskDueDate').value = task.dueDate || '';
        
        document.getElementById('editModal').classList.add('active');
    }
}

function closeEditModal() {
    editingTaskId = null;
    document.getElementById('editModal').classList.remove('active');
}

function handleEditTask(e) {
    e.preventDefault();
    
    const task = tasks.find(t => t.id === editingTaskId);
    
    if (task) {
        task.text = document.getElementById('editTaskInput').value.trim();
        task.priority = document.getElementById('editTaskPriority').value;
        task.category = document.getElementById('editTaskCategory').value;
        task.dueDate = document.getElementById('editTaskDueDate').value;
        
        saveTasks();
        renderTasks();
        closeEditModal();
        
        showToast('Task updated successfully!');
    }
}

function openDeleteModal(id) {
    deletingTaskId = id;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    deletingTaskId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

function confirmDelete() {
    if (deletingTaskId) {
        tasks = tasks.filter(t => t.id !== deletingTaskId);
        saveTasks();
        renderTasks();
        updateStats();
        closeDeleteModal();
        
        showToast('Task deleted successfully');
    }
}

function clearCompleted() {
    const completedCount = tasks.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        showToast('No completed tasks to clear');
        return;
    }
    
    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
        updateStats();
        
        showToast(`${completedCount} completed task(s) cleared`);
    }
}

function clearAll() {
    if (tasks.length === 0) {
        showToast('No tasks to clear');
        return;
    }
    
    if (confirm('Delete all tasks? This cannot be undone.')) {
        tasks = [];
        saveTasks();
        renderTasks();
        updateStats();
        
        showToast('All tasks cleared');
    }
}

// ===== Rendering =====
function renderTasks() {
    const container = document.getElementById('tasksContainer');
    const emptyState = document.getElementById('emptyState');
    
    // Apply filters
    let filteredTasks = getFilteredTasks();
    
    // Apply search
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task =>
            task.text.toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply sort
    filteredTasks = getSortedTasks(filteredTasks);
    
    // Update counter
    updateTaskCounter(filteredTasks.length);
    
    // Show/hide empty state
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        container.innerHTML = '';
        return;
    }
    
    emptyState.classList.add('hidden');
    
    // Render tasks
    container.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    
    // Add event listeners
    filteredTasks.forEach(task => {
        const taskElement = container.querySelector(`[data-id="${task.id}"]`);
        
        taskElement.querySelector('.task-checkbox').addEventListener('click', () => toggleTask(task.id));
        taskElement.querySelector('.edit').addEventListener('click', () => openEditModal(task.id));
        taskElement.querySelector('.delete').addEventListener('click', () => openDeleteModal(task.id));
    });
}

function createTaskHTML(task) {
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
    const categoryIcon = getCategoryIcon(task.category);
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-checkbox ${task.completed ? 'checked' : ''}">
                <i class="fas fa-check"></i>
            </div>
            
            <div class="task-content-wrapper">
                <div class="task-text">${escapeHtml(task.text)}</div>
                
                <div class="task-meta">
                    <span class="task-priority ${task.priority}">
                        <i class="fas fa-flag"></i>
                        ${task.priority}
                    </span>
                    
                    <span class="task-category">
                        <i class="${categoryIcon}"></i>
                        ${task.category}
                    </span>
                    
                    ${task.dueDate ? `
                        <span class="task-due-date ${isOverdue ? 'overdue' : ''}">
                            <i class="fas fa-calendar"></i>
                            ${formatDate(task.dueDate)}
                        </span>
                    ` : ''}
                    
                    <span class="task-created">
                        <i class="fas fa-clock"></i>
                        ${formatRelativeTime(task.createdAt)}
                    </span>
                </div>
            </div>
            
            <div class="task-actions">
                <button class="task-action-btn edit" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-action-btn delete" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
}

// ===== Filtering and Sorting =====
function getFilteredTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        default:
            return tasks;
    }
}

function getSortedTasks(taskList) {
    const sorted = [...taskList];
    
    switch (currentSort) {
        case 'date-asc':
            return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        
        case 'date-desc':
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        case 'priority':
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return sorted.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        
        case 'due-date':
            return sorted.sort((a, b) => {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });
        
        case 'alphabetical':
            return sorted.sort((a, b) => a.text.localeCompare(b.text));
        
        default:
            return sorted;
    }
}

function handleFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    currentFilter = filter;
    
    // Update active state
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
    
    renderTasks();
}

function handleSort(e) {
    currentSort = e.target.value;
    renderTasks();
}

function handleSearch() {
    renderTasks();
}

// ===== Statistics =====
function updateStats() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('progressPercentage').textContent = progress + '%';
}

function updateTaskCounter(count) {
    const counter = document.getElementById('taskCounter');
    counter.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
}

// ===== Theme Management =====
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const icon = document.querySelector('#themeToggle i');
    
    if (document.body.classList.contains('dark-theme')) {
        icon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    } else {
        icon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    }
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    const icon = document.querySelector('#themeToggle i');
    
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        icon.className = 'fas fa-sun';
    }
}

// ===== View Toggle =====
function toggleView() {
    const container = document.getElementById('tasksContainer');
    const icon = document.querySelector('#viewToggle i');
    
    if (currentView === 'list') {
        currentView = 'grid';
        container.classList.add('grid-view');
        container.classList.remove('list-view');
        icon.className = 'fas fa-list';
    } else {
        currentView = 'list';
        container.classList.add('list-view');
        container.classList.remove('grid-view');
        icon.className = 'fas fa-th-large';
    }
    
    localStorage.setItem('view', currentView);
}

function loadView() {
    const view = localStorage.getItem('view') || 'list';
    currentView = view;
    
    const container = document.getElementById('tasksContainer');
    const icon = document.querySelector('#viewToggle i');
    
    if (view === 'grid') {
        container.classList.add('grid-view');
        icon.className = 'fas fa-list';
    } else {
        container.classList.add('list-view');
        icon.className = 'fas fa-th-large';
    }
}

// ===== Storage =====
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ===== Utility Functions =====
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Remove time part for comparison
    date.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);
    
    if (date.getTime() === today.getTime()) {
        return 'Today';
    } else if (date.getTime() === tomorrow.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
    }
}

function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getCategoryIcon(category) {
    const icons = {
        personal: 'fas fa-user',
        work: 'fas fa-briefcase',
        shopping: 'fas fa-shopping-cart',
        health: 'fas fa-heart',
        other: 'fas fa-folder'
    };
    
    return icons[category] || 'fas fa-folder';
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== Demo Data (Optional) =====
function addDemoTasks() {
    if (tasks.length === 0) {
        const demoTasks = [
            {
                id: generateId(),
                text: 'Welcome to TaskFlow! 🎉',
                completed: false,
                priority: 'high',
                category: 'personal',
                dueDate: new Date().toISOString().split('T')[0],
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                text: 'Complete the project presentation',
                completed: false,
                priority: 'high',
                category: 'work',
                dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                createdAt: new Date(Date.now() - 3600000).toISOString()
            },
            {
                id: generateId(),
                text: 'Buy groceries for the week',
                completed: false,
                priority: 'medium',
                category: 'shopping',
                dueDate: '',
                createdAt: new Date(Date.now() - 7200000).toISOString()
            }
        ];
        
        tasks = demoTasks;
        saveTasks();
    }
}

// Uncomment to add demo tasks on first load
// addDemoTasks();

console.log('%c✓ TaskFlow Loaded! ', 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px; border-radius: 5px; font-size: 14px; font-weight: bold;');
