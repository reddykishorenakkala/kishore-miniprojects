// ===== Data Storage =====
let projects = JSON.parse(localStorage.getItem('projects')) || [];
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let teamMembers = JSON.parse(localStorage.getItem('teamMembers')) || [];
let activities = JSON.parse(localStorage.getItem('activities')) || [];

let currentProjectId = null;
let currentTaskId = null;
let draggedTask = null;

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    loadDemoData();
    renderDashboard();
    renderSidebarProjects();
    updateCounters();
    loadTheme();
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const view = e.currentTarget.dataset.view;
            switchView(view);
        });
    });

    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', toggleSidebar);
    document.getElementById('sidebarToggle').addEventListener('click', toggleSidebar);

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Project actions
    document.getElementById('addProjectBtn').addEventListener('click', () => openProjectModal());
    document.getElementById('newProjectBtn').addEventListener('click', () => openProjectModal());
    document.getElementById('projectForm').addEventListener('submit', saveProject);

    // Task actions
    document.getElementById('createTaskBtn').addEventListener('click', () => openTaskModal());
    document.getElementById('newTaskBtn').addEventListener('click', () => openTaskModal());
    document.getElementById('taskForm').addEventListener('submit', saveTask);

    // Team member actions
    document.getElementById('addTeamMemberBtn').addEventListener('click', () => openTeamMemberModal());
    document.getElementById('teamMemberForm').addEventListener('submit', saveTeamMember);

    // View toggles
    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const viewType = e.currentTarget.dataset.viewType;
            toggleProjectsView(viewType);
        });
    });

    // Filters
    document.getElementById('projectStatusFilter')?.addEventListener('change', filterProjects);
    document.getElementById('taskProjectFilter')?.addEventListener('change', filterTasks);
    document.getElementById('taskPriorityFilter')?.addEventListener('change', filterTasks);

    // Search
    document.getElementById('globalSearch').addEventListener('input', handleGlobalSearch);

    // Drag and drop for tasks
    setupDragAndDrop();

    // Color picker for team members
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
}

// ===== View Management =====
function switchView(viewName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });

    // Update view containers
    document.querySelectorAll('.view-container').forEach(container => {
        container.classList.remove('active');
    });
    document.getElementById(viewName + 'View').classList.add('active');

    // Render specific view content
    switch(viewName) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'projects':
            renderProjects();
            break;
        case 'tasks':
            renderKanbanBoard();
            break;
        case 'team':
            renderTeam();
            break;
        case 'calendar':
            renderCalendar();
            break;
        case 'analytics':
            renderAnalytics();
            break;
    }
}

// ===== Dashboard =====
function renderDashboard() {
    updateStats();
    renderRecentProjects();
    renderRecentActivity();
}

function updateStats() {
    document.getElementById('statTotalProjects').textContent = projects.length;
    document.getElementById('statCompletedTasks').textContent = tasks.filter(t => t.status === 'done').length;
    document.getElementById('statInProgress').textContent = tasks.filter(t => t.status === 'in-progress').length;
    document.getElementById('statTeamMembers').textContent = teamMembers.length;
}

function renderRecentProjects() {
    const container = document.getElementById('recentProjects');
    const recentProjects = projects.slice(0, 3);
    
    container.innerHTML = recentProjects.map(project => createProjectCard(project)).join('');
}

function renderRecentActivity() {
    const container = document.getElementById('recentActivity');
    const recentActivities = activities.slice(0, 5);
    
    container.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon" style="background: ${activity.color};">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.text}</p>
                <span>${formatDate(activity.timestamp)}</span>
            </div>
        </div>
    `).join('');
}

// ===== Projects =====
function renderProjects() {
    const container = document.getElementById('projectsContainer');
    const filteredProjects = getFilteredProjects();
    
    if (filteredProjects.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-folder-open"></i><p>No projects found</p></div>';
        return;
    }
    
    container.innerHTML = filteredProjects.map(project => createProjectCard(project)).join('');
}

function createProjectCard(project) {
    const projectTasks = tasks.filter(t => t.projectId === project.id);
    const completedTasks = projectTasks.filter(t => t.status === 'done').length;
    const progress = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
    
    const members = project.members.map(memberId => {
        const member = teamMembers.find(m => m.id === memberId);
        return member ? `<div class="member-avatar" style="background: ${member.color};">${getInitials(member.name)}</div>` : '';
    }).join('');

    return `
        <div class="project-card" onclick="viewProject('${project.id}')">
            <div class="project-card-header">
                <div class="project-card-title">
                    <div class="project-card-color" style="background: ${project.color};"></div>
                    <h3>${escapeHtml(project.name)}</h3>
                </div>
                <button class="project-card-menu" onclick="event.stopPropagation(); editProject('${project.id}')">
                    <i class="fas fa-ellipsis-v"></i>
                </button>
            </div>
            <p class="project-card-description">${escapeHtml(project.description || 'No description')}</p>
            <div class="project-card-meta">
                <div class="project-card-date">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(project.dueDate)}</span>
                </div>
                <span class="project-card-status status-${project.status}">${project.status.replace('-', ' ')}</span>
            </div>
            <div class="project-card-progress">
                <div class="progress-label">
                    <span>Progress</span>
                    <span>${progress}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%;"></div>
                </div>
            </div>
            <div class="project-card-footer">
                <div class="project-members">${members}</div>
                <div class="task-count-badge">
                    <i class="fas fa-tasks"></i>
                    <span>${projectTasks.length}</span>
                </div>
            </div>
        </div>
    `;
}

function getFilteredProjects() {
    const statusFilter = document.getElementById('projectStatusFilter')?.value || 'all';
    
    return projects.filter(project => {
        if (statusFilter === 'all') return true;
        return project.status === statusFilter;
    });
}

function toggleProjectsView(viewType) {
    const container = document.getElementById('projectsContainer');
    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.viewType === viewType) {
            btn.classList.add('active');
        }
    });
    
    container.className = 'projects-container ' + viewType + '-view';
}

function viewProject(projectId) {
    currentProjectId = projectId;
    switchView('tasks');
    document.getElementById('taskProjectFilter').value = projectId;
    renderKanbanBoard();
}

// ===== Tasks & Kanban Board =====
function renderKanbanBoard() {
    const statuses = ['todo', 'in-progress', 'review', 'done'];
    const filteredTasks = getFilteredTasks();
    
    statuses.forEach(status => {
        const container = document.getElementById(status.replace('-', '') === 'inprogress' ? 'inProgressTasks' : status + 'Tasks');
        const statusTasks = filteredTasks.filter(t => t.status === status);
        
        container.innerHTML = statusTasks.map(task => createTaskCard(task)).join('');
        
        // Update count
        const countId = status.replace('-', '') === 'inprogress' ? 'inProgressCount' : status + 'Count';
        document.getElementById(countId).textContent = statusTasks.length;
    });
}

function createTaskCard(task) {
    const project = projects.find(p => p.id === task.projectId);
    const assignee = teamMembers.find(m => m.id === task.assigneeId);
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
    
    return `
        <div class="task-card" draggable="true" data-task-id="${task.id}" ondragstart="handleTaskDragStart(event)" ondragend="handleTaskDragEnd(event)">
            <div class="task-header">
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
                <button class="task-menu" onclick="editTask('${task.id}')">
                    <i class="fas fa-ellipsis-v"></i>
                </button>
            </div>
            <h4 class="task-title">${escapeHtml(task.title)}</h4>
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            ${task.tags.length > 0 ? `
                <div class="task-tags">
                    ${task.tags.map(tag => `<span class="task-tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
            <div class="task-footer">
                ${assignee ? `<div class="task-assignee" style="background: ${assignee.color};" title="${assignee.name}">${getInitials(assignee.name)}</div>` : '<div class="task-assignee" style="background: #94a3b8;">?</div>'}
                ${task.dueDate ? `<div class="task-due-date ${isOverdue ? 'overdue' : ''}"><i class="fas fa-calendar"></i><span>${formatDate(task.dueDate)}</span></div>` : ''}
            </div>
        </div>
    `;
}

function getFilteredTasks() {
    const projectFilter = document.getElementById('taskProjectFilter')?.value || 'all';
    const priorityFilter = document.getElementById('taskPriorityFilter')?.value || 'all';
    
    return tasks.filter(task => {
        if (projectFilter !== 'all' && task.projectId !== projectFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        return true;
    });
}

function addTaskToColumn(status) {
    openTaskModal(status);
}

// ===== Drag and Drop =====
function setupDragAndDrop() {
    const columns = document.querySelectorAll('.column-tasks');
    
    columns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('drop', handleDrop);
        column.addEventListener('dragenter', handleDragEnter);
        column.addEventListener('dragleave', handleDragLeave);
    });
}

function handleTaskDragStart(e) {
    draggedTask = e.target;
    e.dataTransfer.effectAllowed = 'move';
    e.target.classList.add('dragging');
}

function handleTaskDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedTask = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    if (e.target.classList.contains('column-tasks')) {
        e.target.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    if (e.target.classList.contains('column-tasks')) {
        e.target.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    
    if (!draggedTask) return;
    
    const column = e.currentTarget;
    column.classList.remove('drag-over');
    
    const taskId = draggedTask.dataset.taskId;
    const newStatus = column.parentElement.dataset.status;
    
    // Update task status
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        saveTasks();
        addActivity(`Task "${task.title}" moved to ${newStatus.replace('-', ' ')}`, 'fas fa-arrows-alt', '#4facfe');
        renderKanbanBoard();
        showToast('Task moved successfully!');
    }
}

// ===== Team Management =====
function renderTeam() {
    const container = document.getElementById('teamGrid');
    
    if (teamMembers.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><p>No team members found</p></div>';
        return;
    }
    
    container.innerHTML = teamMembers.map(member => `
        <div class="team-member-card">
            <div class="team-member-avatar" style="background: ${member.color};">
                ${getInitials(member.name)}
            </div>
            <h3>${escapeHtml(member.name)}</h3>
            <p class="role">${escapeHtml(member.role)}</p>
            <p class="email">${escapeHtml(member.email)}</p>
            <div class="team-member-stats">
                <div class="team-stat">
                    <h4>${tasks.filter(t => t.assigneeId === member.id).length}</h4>
                    <p>Tasks</p>
                </div>
                <div class="team-stat">
                    <h4>${tasks.filter(t => t.assigneeId === member.id && t.status === 'done').length}</h4>
                    <p>Completed</p>
                </div>
                <div class="team-stat">
                    <h4>${projects.filter(p => p.members.includes(member.id)).length}</h4>
                    <p>Projects</p>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== Calendar =====
function renderCalendar() {
    // Simple calendar implementation
    const calendarGrid = document.getElementById('calendarGrid');
    const daysInMonth = 31;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    let html = days.map(day => `<div style="font-weight: 600; text-align: center; padding: 0.5rem;">${day}</div>`).join('');
    
    for (let i = 1; i <= daysInMonth; i++) {
        const hasTasks = tasks.some(t => t.dueDate && new Date(t.dueDate).getDate() === i);
        const isToday = i === new Date().getDate();
        
        html += `
            <div class="calendar-day ${isToday ? 'today' : ''} ${hasTasks ? 'has-tasks' : ''}">
                <div>${i}</div>
            </div>
        `;
    }
    
    calendarGrid.innerHTML = html;
}

// ===== Analytics =====
function renderAnalytics() {
    renderProgressChart();
    renderTaskDistribution();
    renderPerformanceChart();
}

function renderProgressChart() {
    const container = document.getElementById('progressChart');
    
    const chartData = projects.map(project => {
        const projectTasks = tasks.filter(t => t.projectId === project.id);
        const completed = projectTasks.filter(t => t.status === 'done').length;
        const progress = projectTasks.length > 0 ? Math.round((completed / projectTasks.length) * 100) : 0;
        
        return `
            <div style="margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-weight: 600;">${escapeHtml(project.name)}</span>
                    <span style="color: var(--primary-color); font-weight: 600;">${progress}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%;"></div>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = chartData || '<p style="text-align: center; color: var(--text-secondary);">No data available</p>';
}

function renderTaskDistribution() {
    const container = document.getElementById('taskDistribution');
    
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const review = tasks.filter(t => t.status === 'review').length;
    const done = tasks.filter(t => t.status === 'done').length;
    const total = tasks.length;
    
    if (total === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No tasks available</p>';
        return;
    }
    
    container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 12px; height: 12px; border-radius: 50%; background: #667eea;"></div>
                    <span>To Do</span>
                </div>
                <span style="font-weight: 600;">${todo} (${Math.round(todo/total*100)}%)</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 12px; height: 12px; border-radius: 50%; background: #feca57;"></div>
                    <span>In Progress</span>
                </div>
                <span style="font-weight: 600;">${inProgress} (${Math.round(inProgress/total*100)}%)</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 12px; height: 12px; border-radius: 50%; background: #4facfe;"></div>
                    <span>Review</span>
                </div>
                <span style="font-weight: 600;">${review} (${Math.round(review/total*100)}%)</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 12px; height: 12px; border-radius: 50%; background: #43e97b;"></div>
                    <span>Done</span>
                </div>
                <span style="font-weight: 600;">${done} (${Math.round(done/total*100)}%)</span>
            </div>
        </div>
    `;
}

function renderPerformanceChart() {
    const container = document.getElementById('performanceChart');
    
    const memberPerformance = teamMembers.map(member => {
        const memberTasks = tasks.filter(t => t.assigneeId === member.id);
        const completed = memberTasks.filter(t => t.status === 'done').length;
        const percentage = memberTasks.length > 0 ? Math.round((completed / memberTasks.length) * 100) : 0;
        
        return `
            <div style="margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-weight: 600;">${escapeHtml(member.name)}</span>
                    <span>${completed}/${memberTasks.length} tasks</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%;"></div>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = memberPerformance || '<p style="text-align: center; color: var(--text-secondary);">No data available</p>';
}

// ===== Modals =====
function openProjectModal(projectId = null) {
    const modal = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const title = document.getElementById('projectModalTitle');
    
    form.reset();
    currentProjectId = projectId;
    
    // Populate team members checkboxes
    const membersContainer = document.getElementById('projectMembers');
    membersContainer.innerHTML = teamMembers.map(member => `
        <div class="member-checkbox">
            <input type="checkbox" id="member-${member.id}" value="${member.id}">
            <label for="member-${member.id}">${escapeHtml(member.name)}</label>
        </div>
    `).join('');
    
    if (projectId) {
        title.textContent = 'Edit Project';
        const project = projects.find(p => p.id === projectId);
        if (project) {
            document.getElementById('projectName').value = project.name;
            document.getElementById('projectDescription').value = project.description || '';
            document.getElementById('projectStartDate').value = project.startDate || '';
            document.getElementById('projectDueDate').value = project.dueDate || '';
            document.getElementById('projectStatus').value = project.status;
            document.getElementById('projectPriority').value = project.priority;
            document.getElementById('projectColor').value = project.color;
            
            project.members.forEach(memberId => {
                const checkbox = document.getElementById('member-' + memberId);
                if (checkbox) checkbox.checked = true;
            });
        }
    } else {
        title.textContent = 'Create New Project';
    }
    
    modal.classList.add('active');
}

function openTaskModal(status = 'todo', taskId = null) {
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const title = document.getElementById('taskModalTitle');
    
    form.reset();
    currentTaskId = taskId;
    
    // Populate project dropdown
    const projectSelect = document.getElementById('taskProject');
    projectSelect.innerHTML = '<option value="">Select Project</option>' + 
        projects.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
    
    // Populate assignee dropdown
    const assigneeSelect = document.getElementById('taskAssignee');
    assigneeSelect.innerHTML = '<option value="">Select Member</option>' + 
        teamMembers.map(m => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('');
    
    if (taskId) {
        title.textContent = 'Edit Task';
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskProject').value = task.projectId;
            document.getElementById('taskStatus').value = task.status;
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskDueDate').value = task.dueDate || '';
            document.getElementById('taskAssignee').value = task.assigneeId || '';
            document.getElementById('taskTags').value = task.tags.join(', ');
        }
    } else {
        title.textContent = 'Create New Task';
        document.getElementById('taskStatus').value = status;
    }
    
    modal.classList.add('active');
}

function openTeamMemberModal() {
    const modal = document.getElementById('teamMemberModal');
    const form = document.getElementById('teamMemberForm');
    form.reset();
    
    // Select first color by default
    document.querySelector('.color-option').classList.add('selected');
    
    modal.classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// ===== Save Functions =====
function saveProject(e) {
    e.preventDefault();
    
    const selectedMembers = Array.from(document.querySelectorAll('#projectMembers input:checked')).map(cb => cb.value);
    
    const projectData = {
        name: document.getElementById('projectName').value,
        description: document.getElementById('projectDescription').value,
        startDate: document.getElementById('projectStartDate').value,
        dueDate: document.getElementById('projectDueDate').value,
        status: document.getElementById('projectStatus').value,
        priority: document.getElementById('projectPriority').value,
        color: document.getElementById('projectColor').value,
        members: selectedMembers
    };
    
    if (currentProjectId) {
        const index = projects.findIndex(p => p.id === currentProjectId);
        projects[index] = { ...projects[index], ...projectData };
        addActivity(`Project "${projectData.name}" updated`, 'fas fa-edit', '#4facfe');
    } else {
        const newProject = {
            id: generateId(),
            ...projectData,
            createdAt: new Date().toISOString()
        };
        projects.push(newProject);
        addActivity(`New project "${projectData.name}" created`, 'fas fa-plus-circle', '#43e97b');
    }
    
    saveProjects();
    closeModal('projectModal');
    renderProjects();
    renderSidebarProjects();
    updateCounters();
    showToast('Project saved successfully!');
}

function saveTask(e) {
    e.preventDefault();
    
    const tags = document.getElementById('taskTags').value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag);
    
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        projectId: document.getElementById('taskProject').value,
        status: document.getElementById('taskStatus').value,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value,
        assigneeId: document.getElementById('taskAssignee').value,
        tags: tags
    };
    
    if (currentTaskId) {
        const index = tasks.findIndex(t => t.id === currentTaskId);
        tasks[index] = { ...tasks[index], ...taskData };
        addActivity(`Task "${taskData.title}" updated`, 'fas fa-edit', '#4facfe');
    } else {
        const newTask = {
            id: generateId(),
            ...taskData,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
        addActivity(`New task "${taskData.title}" created`, 'fas fa-check-circle', '#43e97b');
    }
    
    saveTasks();
    closeModal('taskModal');
    renderKanbanBoard();
    updateCounters();
    showToast('Task saved successfully!');
}

function saveTeamMember(e) {
    e.preventDefault();
    
    const selectedColor = document.querySelector('.color-option.selected');
    const color = selectedColor ? selectedColor.dataset.color : '#667eea';
    
    const memberData = {
        id: generateId(),
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        role: document.getElementById('memberRole').value,
        color: color,
        createdAt: new Date().toISOString()
    };
    
    teamMembers.push(memberData);
    saveTeamMembers();
    closeModal('teamMemberModal');
    renderTeam();
    updateCounters();
    addActivity(`${memberData.name} joined the team`, 'fas fa-user-plus', '#f093fb');
    showToast('Team member added successfully!');
}

// ===== Edit Functions =====
function editProject(projectId) {
    openProjectModal(projectId);
}

function editTask(taskId) {
    openTaskModal(null, taskId);
}

// ===== Search =====
function handleGlobalSearch(e) {
    const query = e.target.value.toLowerCase();
    if (query.length < 2) return;
    
    // Search in projects, tasks, and team members
    const projectResults = projects.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
    );
    
    const taskResults = tasks.filter(t => 
        t.title.toLowerCase().includes(query) || 
        t.description.toLowerCase().includes(query)
    );
    
    const teamResults = teamMembers.filter(m => 
        m.name.toLowerCase().includes(query) || 
        m.email.toLowerCase().includes(query)
    );
    
    console.log('Search results:', { projects: projectResults, tasks: taskResults, team: teamResults });
}

function filterProjects() {
    renderProjects();
}

function filterTasks() {
    renderKanbanBoard();
}

// ===== Sidebar =====
function renderSidebarProjects() {
    const container = document.getElementById('sidebarProjectList');
    const recentProjects = projects.slice(0, 5);
    
    container.innerHTML = recentProjects.map(project => `
        <li class="project-item" onclick="viewProject('${project.id}')">
            <div class="project-color" style="background: ${project.color};"></div>
            <span>${escapeHtml(project.name)}</span>
        </li>
    `).join('');
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('mobile-open');
}

// ===== Theme =====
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

// ===== Utilities =====
function updateCounters() {
    document.getElementById('projectCount').textContent = projects.length;
    document.getElementById('taskCount').textContent = tasks.length;
    document.getElementById('teamCount').textContent = teamMembers.length;
    
    // Update task project filter
    const taskProjectFilter = document.getElementById('taskProjectFilter');
    if (taskProjectFilter) {
        const currentValue = taskProjectFilter.value;
        taskProjectFilter.innerHTML = '<option value="all">All Projects</option>' + 
            projects.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
        taskProjectFilter.value = currentValue;
    }
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substr(0, 2);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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

function addActivity(text, icon, color) {
    activities.unshift({
        id: generateId(),
        text: text,
        icon: icon,
        color: color,
        timestamp: new Date().toISOString()
    });
    
    if (activities.length > 50) {
        activities = activities.slice(0, 50);
    }
    
    saveActivities();
}

// ===== Storage =====
function saveProjects() {
    localStorage.setItem('projects', JSON.stringify(projects));
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function saveTeamMembers() {
    localStorage.setItem('teamMembers', JSON.stringify(teamMembers));
}

function saveActivities() {
    localStorage.setItem('activities', JSON.stringify(activities));
}

// ===== Demo Data =====
function loadDemoData() {
    if (projects.length === 0) {
        // Add demo team members
        teamMembers = [
            { id: '1', name: 'John Doe', email: 'john@example.com', role: 'manager', color: '#667eea', createdAt: new Date().toISOString() },
            { id: '2', name: 'Sarah Smith', email: 'sarah@example.com', role: 'developer', color: '#f093fb', createdAt: new Date().toISOString() },
            { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'designer', color: '#4facfe', createdAt: new Date().toISOString() },
            { id: '4', name: 'Emily Brown', email: 'emily@example.com', role: 'qa', color: '#43e97b', createdAt: new Date().toISOString() }
        ];
        
        // Add demo projects
        projects = [
            {
                id: 'p1',
                name: 'Website Redesign',
                description: 'Complete overhaul of company website with modern design',
                startDate: '2024-01-01',
                dueDate: '2024-03-31',
                status: 'active',
                priority: 'high',
                color: '#667eea',
                members: ['1', '2', '3'],
                createdAt: new Date().toISOString()
            },
            {
                id: 'p2',
                name: 'Mobile App Development',
                description: 'Build native iOS and Android applications',
                startDate: '2024-02-01',
                dueDate: '2024-06-30',
                status: 'active',
                priority: 'high',
                color: '#f093fb',
                members: ['2', '4'],
                createdAt: new Date().toISOString()
            },
            {
                id: 'p3',
                name: 'Marketing Campaign',
                description: 'Q1 marketing campaign for product launch',
                startDate: '2024-01-15',
                dueDate: '2024-04-15',
                status: 'active',
                priority: 'medium',
                color: '#4facfe',
                members: ['1', '3'],
                createdAt: new Date().toISOString()
            }
        ];
        
        // Add demo tasks
        tasks = [
            {
                id: 't1',
                title: 'Design Homepage Mockups',
                description: 'Create initial design concepts for the new homepage',
                projectId: 'p1',
                status: 'done',
                priority: 'high',
                dueDate: '2024-02-15',
                assigneeId: '3',
                tags: ['design', 'ui'],
                createdAt: new Date().toISOString()
            },
            {
                id: 't2',
                title: 'Setup Development Environment',
                description: 'Configure local dev environment and CI/CD pipeline',
                projectId: 'p1',
                status: 'done',
                priority: 'high',
                dueDate: '2024-02-10',
                assigneeId: '2',
                tags: ['dev', 'setup'],
                createdAt: new Date().toISOString()
            },
            {
                id: 't3',
                title: 'Implement Navigation Component',
                description: 'Build responsive navigation with mobile menu',
                projectId: 'p1',
                status: 'in-progress',
                priority: 'high',
                dueDate: '2024-02-20',
                assigneeId: '2',
                tags: ['dev', 'frontend'],
                createdAt: new Date().toISOString()
            },
            {
                id: 't4',
                title: 'Create API Documentation',
                description: 'Document all API endpoints and responses',
                projectId: 'p2',
                status: 'todo',
                priority: 'medium',
                dueDate: '2024-02-25',
                assigneeId: '2',
                tags: ['documentation', 'api'],
                createdAt: new Date().toISOString()
            },
            {
                id: 't5',
                title: 'Test User Authentication Flow',
                description: 'Comprehensive testing of login/signup/reset password',
                projectId: 'p2',
                status: 'review',
                priority: 'high',
                dueDate: '2024-02-18',
                assigneeId: '4',
                tags: ['testing', 'auth'],
                createdAt: new Date().toISOString()
            }
        ];
        
        // Add demo activities
        activities = [
            { id: 'a1', text: 'Project "Website Redesign" created', icon: 'fas fa-plus-circle', color: '#43e97b', timestamp: new Date(Date.now() - 86400000).toISOString() },
            { id: 'a2', text: 'Task "Design Homepage Mockups" completed', icon: 'fas fa-check-circle', color: '#43e97b', timestamp: new Date(Date.now() - 43200000).toISOString() },
            { id: 'a3', text: 'Sarah Smith joined the team', icon: 'fas fa-user-plus', color: '#f093fb', timestamp: new Date(Date.now() - 172800000).toISOString() }
        ];
        
        saveProjects();
        saveTasks();
        saveTeamMembers();
        saveActivities();
    }
}

console.log('%c🚀 ProjectHub Loaded Successfully! ', 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px; border-radius: 5px; font-size: 14px; font-weight: bold;');
