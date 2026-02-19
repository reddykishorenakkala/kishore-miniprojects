// App State
let notes = [];
let currentNoteId = null;
let currentFilter = 'all';
let currentCategory = null;
let viewMode = 'grid';
let autoSaveInterval = null;
let categories = [
    { id: 'personal', name: 'Personal', icon: '🏠' },
    { id: 'work', name: 'Work', icon: '💼' },
    { id: 'ideas', name: 'Ideas', icon: '💡' },
    { id: 'todo', name: 'To-Do', icon: '✅' }
];

// Settings
let settings = {
    autoSave: true,
    confirmDelete: true,
    autoSaveDelay: 3000
};

// DOM Elements
const sidebar = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebar');
const searchInput = document.getElementById('searchInput');
const newNoteBtn = document.getElementById('newNoteBtn');
const emptyNewNoteBtn = document.getElementById('emptyNewNoteBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const categoryBtns = document.querySelectorAll('.category-btn');
const addCategoryBtn = document.getElementById('addCategoryBtn');
const settingsBtn = document.getElementById('settingsBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const themeToggle = document.getElementById('themeToggle');
const sortBySelect = document.getElementById('sortBy');
const gridViewBtn = document.getElementById('gridViewBtn');
const listViewBtn = document.getElementById('listViewBtn');

const notesListView = document.getElementById('notesListView');
const noteEditorView = document.getElementById('noteEditorView');
const notesGrid = document.getElementById('notesGrid');
const emptyState = document.getElementById('emptyState');
const viewTitle = document.getElementById('viewTitle');

const backBtn = document.getElementById('backBtn');
const toggleFavoriteBtn = document.getElementById('toggleFavorite');
const pinNoteBtn = document.getElementById('pinNote');
const colorPickerBtn = document.getElementById('colorPicker');
const colorPalette = document.getElementById('colorPalette');
const categorySelector = document.getElementById('categorySelector');
const archiveNoteBtn = document.getElementById('archiveNote');
const deleteNoteBtn = document.getElementById('deleteNote');
const saveNoteBtn = document.getElementById('saveNote');

const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const wordCount = document.getElementById('wordCount');
const charCount = document.getElementById('charCount');
const lastModified = document.getElementById('lastModified');

const toolbarBtns = document.querySelectorAll('.toolbar-btn');
const insertLinkBtn = document.getElementById('insertLinkBtn');

// Modals
const addCategoryModal = document.getElementById('addCategoryModal');
const insertLinkModal = document.getElementById('insertLinkModal');
const settingsModal = document.getElementById('settingsModal');
const deleteModal = document.getElementById('deleteModal');

// Initialize
loadFromLocalStorage();
renderNotes();
updateCounts();
setupEventListeners();
startAutoSave();

// Event Listeners
function setupEventListeners() {
    // Sidebar
    toggleSidebarBtn.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
    searchInput.addEventListener('input', handleSearch);
    newNoteBtn.addEventListener('click', createNewNote);
    emptyNewNoteBtn.addEventListener('click', createNewNote);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            currentCategory = null;
            categoryBtns.forEach(cb => cb.classList.remove('active'));
            updateViewTitle();
            renderNotes();
        });
    });
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            currentFilter = 'all';
            filterBtns.forEach(fb => fb.classList.remove('active'));
            filterBtns[0].classList.add('active');
            updateViewTitle();
            renderNotes();
        });
    });
    
    addCategoryBtn.addEventListener('click', () => showModal(addCategoryModal));
    settingsBtn.addEventListener('click', () => showModal(settingsModal));
    exportBtn.addEventListener('click', exportNotes);
    importBtn.addEventListener('click', () => document.getElementById('importFileInput').click());
    document.getElementById('importFileInput').addEventListener('change', importNotes);
    themeToggle.addEventListener('click', toggleTheme);
    
    sortBySelect.addEventListener('change', renderNotes);
    gridViewBtn.addEventListener('click', () => setViewMode('grid'));
    listViewBtn.addEventListener('click', () => setViewMode('list'));
    
    // Editor
    backBtn.addEventListener('click', () => {
        saveCurrentNote();
        showNotesListView();
    });
    
    toggleFavoriteBtn.addEventListener('click', toggleFavorite);
    pinNoteBtn.addEventListener('click', togglePin);
    colorPickerBtn.addEventListener('click', () => colorPalette.classList.toggle('visible'));
    archiveNoteBtn.addEventListener('click', archiveNote);
    deleteNoteBtn.addEventListener('click', deleteNote);
    saveNoteBtn.addEventListener('click', saveCurrentNote);
    
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.color-option').forEach(o => o.classList.remove('active'));
            option.classList.add('active');
            const color = option.dataset.color;
            noteTitle.style.background = color;
            noteContent.style.background = color;
        });
    });
    
    categorySelector.addEventListener('change', (e) => {
        if (currentNoteId) {
            const note = notes.find(n => n.id === currentNoteId);
            if (note) note.category = e.target.value;
        }
    });
    
    noteTitle.addEventListener('input', updateMetrics);
    noteContent.addEventListener('input', updateMetrics);
    
    // Formatting toolbar
    toolbarBtns.forEach(btn => {
        const command = btn.dataset.command;
        if (command) {
            btn.addEventListener('click', () => {
                if (command === 'formatBlock') {
                    document.execCommand(command, false, btn.dataset.value);
                } else if (command === 'insertCheckbox') {
                    insertCheckbox();
                } else {
                    document.execCommand(command, false, null);
                }
            });
        }
    });
    
    insertLinkBtn.addEventListener('click', () => showModal(insertLinkModal));
    
    // Modal handlers
    document.getElementById('saveCategoryBtn').addEventListener('click', saveNewCategory);
    document.getElementById('cancelCategoryBtn').addEventListener('click', () => hideModal(addCategoryModal));
    document.getElementById('saveLinkBtn').addEventListener('click', insertLink);
    document.getElementById('cancelLinkBtn').addEventListener('click', () => hideModal(insertLinkModal));
    document.getElementById('closeSettingsBtn').addEventListener('click', () => {
        saveSettings();
        hideModal(settingsModal);
    });
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
    document.getElementById('cancelDeleteBtn').addEventListener('click', () => hideModal(deleteModal));
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 's') {
                e.preventDefault();
                saveCurrentNote();
            } else if (e.key === 'n') {
                e.preventDefault();
                createNewNote();
            }
        }
    });
}

// Notes CRUD Operations
function createNewNote() {
    const newNote = {
        id: Date.now().toString(),
        title: '',
        content: '',
        color: '#ffffff',
        category: '',
        favorite: false,
        pinned: false,
        archived: false,
        created: new Date().toISOString(),
        modified: new Date().toISOString()
    };
    
    notes.unshift(newNote);
    editNote(newNote.id);
    saveToLocalStorage();
}

function editNote(noteId) {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    
    currentNoteId = noteId;
    noteTitle.value = note.title;
    noteContent.innerHTML = note.content;
    noteTitle.style.background = note.color;
    noteContent.style.background = note.color;
    categorySelector.value = note.category || '';
    
    toggleFavoriteBtn.textContent = note.favorite ? '★' : '☆';
    pinNoteBtn.textContent = note.pinned ? '📌' : '📍';
    
    updateMetrics();
    showNoteEditorView();
}

function saveCurrentNote() {
    if (!currentNoteId) return;
    
    const note = notes.find(n => n.id === currentNoteId);
    if (!note) return;
    
    note.title = noteTitle.value.trim() || 'Untitled Note';
    note.content = noteContent.innerHTML;
    note.modified = new Date().toISOString();
    note.category = categorySelector.value;
    
    saveToLocalStorage();
    renderNotes();
    updateCounts();
    
    // Show saved indicator
    saveNoteBtn.textContent = '✓ Saved';
    setTimeout(() => {
        saveNoteBtn.textContent = 'Save';
    }, 1500);
}

function deleteNote() {
    if (!currentNoteId) return;
    
    if (settings.confirmDelete) {
        showModal(deleteModal);
    } else {
        confirmDelete();
    }
}

function confirmDelete() {
    notes = notes.filter(n => n.id !== currentNoteId);
    saveToLocalStorage();
    hideModal(deleteModal);
    showNotesListView();
    renderNotes();
    updateCounts();
}

function archiveNote() {
    if (!currentNoteId) return;
    
    const note = notes.find(n => n.id === currentNoteId);
    if (!note) return;
    
    note.archived = !note.archived;
    archiveNoteBtn.textContent = note.archived ? '📂' : '📦';
    saveToLocalStorage();
    updateCounts();
}

function toggleFavorite() {
    if (!currentNoteId) return;
    
    const note = notes.find(n => n.id === currentNoteId);
    if (!note) return;
    
    note.favorite = !note.favorite;
    toggleFavoriteBtn.textContent = note.favorite ? '★' : '☆';
    saveToLocalStorage();
    renderNotes();
    updateCounts();
}

function togglePin() {
    if (!currentNoteId) return;
    
    const note = notes.find(n => n.id === currentNoteId);
    if (!note) return;
    
    note.pinned = !note.pinned;
    pinNoteBtn.textContent = note.pinned ? '📌' : '📍';
    saveToLocalStorage();
    renderNotes();
}

// Rendering
function renderNotes() {
    let filteredNotes = [...notes];
    
    // Apply filters
    if (currentFilter === 'favorites') {
        filteredNotes = filteredNotes.filter(n => n.favorite && !n.archived);
    } else if (currentFilter === 'archived') {
        filteredNotes = filteredNotes.filter(n => n.archived);
    } else {
        filteredNotes = filteredNotes.filter(n => !n.archived);
    }
    
    // Apply category filter
    if (currentCategory) {
        filteredNotes = filteredNotes.filter(n => n.category === currentCategory);
    }
    
    // Apply search
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filteredNotes = filteredNotes.filter(n => 
            n.title.toLowerCase().includes(searchTerm) || 
            n.content.toLowerCase().includes(searchTerm)
        );
    }
    
    // Sort
    const sortBy = sortBySelect.value;
    filteredNotes.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        
        switch(sortBy) {
            case 'created':
                return new Date(b.created) - new Date(a.created);
            case 'title':
                return a.title.localeCompare(b.title);
            case 'title-desc':
                return b.title.localeCompare(a.title);
            default: // modified
                return new Date(b.modified) - new Date(a.modified);
        }
    });
    
    // Render
    notesGrid.innerHTML = '';
    
    if (filteredNotes.length === 0) {
        emptyState.classList.add('visible');
        return;
    }
    
    emptyState.classList.remove('visible');
    
    filteredNotes.forEach(note => {
        const noteCard = createNoteCard(note);
        notesGrid.appendChild(noteCard);
    });
}

function createNoteCard(note) {
    const card = document.createElement('div');
    card.className = `note-card ${note.pinned ? 'pinned' : ''}`;
    card.style.background = note.color;
    card.onclick = () => editNote(note.id);
    
    const preview = note.content.replace(/<[^>]*>/g, '').substring(0, 150);
    const categoryInfo = note.category ? 
        categories.find(c => c.id === note.category) : null;
    
    card.innerHTML = `
        <div class="note-card-header">
            <h3 class="note-card-title">${note.title || 'Untitled Note'}</h3>
            <div class="note-card-icons">
                ${note.pinned ? '<span>📌</span>' : ''}
                ${note.favorite ? '<span>⭐</span>' : ''}
            </div>
        </div>
        <p class="note-card-preview">${preview || 'No content'}</p>
        <div class="note-card-footer">
            ${categoryInfo ? `<span class="note-card-category">${categoryInfo.icon} ${categoryInfo.name}</span>` : '<span></span>'}
            <span>${formatDate(note.modified)}</span>
        </div>
    `;
    
    return card;
}

// UI Functions
function showNotesListView() {
    notesListView.style.display = 'flex';
    noteEditorView.classList.remove('active');
    currentNoteId = null;
}

function showNoteEditorView() {
    notesListView.style.display = 'none';
    noteEditorView.classList.add('active');
}

function setViewMode(mode) {
    viewMode = mode;
    if (mode === 'grid') {
        notesGrid.classList.remove('list-view');
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    } else {
        notesGrid.classList.add('list-view');
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
    }
}

function updateViewTitle() {
    if (currentCategory) {
        const cat = categories.find(c => c.id === currentCategory);
        viewTitle.textContent = cat ? `${cat.icon} ${cat.name}` : 'Notes';
    } else if (currentFilter === 'favorites') {
        viewTitle.textContent = '⭐ Favorites';
    } else if (currentFilter === 'archived') {
        viewTitle.textContent = '📦 Archived';
    } else {
        viewTitle.textContent = 'All Notes';
    }
}

function updateCounts() {
    document.getElementById('countAll').textContent = notes.filter(n => !n.archived).length;
    document.getElementById('countFavorites').textContent = notes.filter(n => n.favorite && !n.archived).length;
    document.getElementById('countArchived').textContent = notes.filter(n => n.archived).length;
}

function updateMetrics() {
    const text = noteContent.innerText || '';
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const chars = text.length;
    
    wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
    charCount.textContent = `${chars} character${chars !== 1 ? 's' : ''}`;
    
    if (currentNoteId) {
        const note = notes.find(n => n.id === currentNoteId);
        if (note) {
            lastModified.textContent = `Last modified: ${formatDate(note.modified)}`;
        }
    }
}

// Formatting Functions
function insertCheckbox() {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.style.marginRight = '8px';
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.insertNode(checkbox);
        range.collapse(false);
    }
}

function insertLink() {
    const text = document.getElementById('linkText').value;
    const url = document.getElementById('linkUrl').value;
    
    if (!text || !url) return;
    
    const link = `<a href="${url}" target="_blank">${text}</a>`;
    document.execCommand('insertHTML', false, link);
    
    document.getElementById('linkText').value = '';
    document.getElementById('linkUrl').value = '';
    hideModal(insertLinkModal);
}

// Category Functions
function saveNewCategory() {
    const name = document.getElementById('newCategoryName').value.trim();
    const icon = document.getElementById('newCategoryIcon').value.trim() || '📁';
    
    if (!name) return;
    
    const id = name.toLowerCase().replace(/\s+/g, '-');
    categories.push({ id, name, icon });
    
    updateCategoryList();
    saveCategoriesToLocalStorage();
    
    document.getElementById('newCategoryName').value = '';
    document.getElementById('newCategoryIcon').value = '';
    hideModal(addCategoryModal);
}

function updateCategoryList() {
    const categoryList = document.getElementById('categoryList');
    categoryList.innerHTML = '';
    
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'category-btn';
        btn.dataset.category = cat.id;
        btn.textContent = `${cat.icon} ${cat.name}`;
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = cat.id;
            currentFilter = 'all';
            filterBtns.forEach(fb => fb.classList.remove('active'));
            filterBtns[0].classList.add('active');
            updateViewTitle();
            renderNotes();
        });
        categoryList.appendChild(btn);
    });
    
    // Update category selector
    categorySelector.innerHTML = '<option value="">No Category</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = `${cat.icon} ${cat.name}`;
        categorySelector.appendChild(option);
    });
}

// Settings
function saveSettings() {
    settings.autoSave = document.getElementById('autoSaveToggle').checked;
    settings.confirmDelete = document.getElementById('confirmDeleteToggle').checked;
    settings.autoSaveDelay = parseInt(document.getElementById('autoSaveInterval').value) * 1000;
    
    localStorage.setItem('notesSettings', JSON.stringify(settings));
    
    if (settings.autoSave) {
        startAutoSave();
    } else {
        stopAutoSave();
    }
}

function loadSettings() {
    const saved = localStorage.getItem('notesSettings');
    if (saved) {
        settings = JSON.parse(saved);
        document.getElementById('autoSaveToggle').checked = settings.autoSave;
        document.getElementById('confirmDeleteToggle').checked = settings.confirmDelete;
        document.getElementById('autoSaveInterval').value = settings.autoSaveDelay / 1000;
    }
}

// Auto-save
function startAutoSave() {
    if (!settings.autoSave) return;
    
    stopAutoSave();
    autoSaveInterval = setInterval(() => {
        if (currentNoteId && noteEditorView.classList.contains('active')) {
            saveCurrentNote();
        }
    }, settings.autoSaveDelay);
}

function stopAutoSave() {
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
        autoSaveInterval = null;
    }
}

// Import/Export
function exportNotes() {
    const dataStr = JSON.stringify(notes, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `notes-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importNotes(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const imported = JSON.parse(event.target.result);
            if (Array.isArray(imported)) {
                if (confirm('This will replace all existing notes. Continue?')) {
                    notes = imported;
                    saveToLocalStorage();
                    renderNotes();
                    updateCounts();
                }
            }
        } catch (err) {
            alert('Invalid file format');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// Search
function handleSearch() {
    renderNotes();
}

// Theme
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.textContent = '☀️';
    }
}

// Modals
function showModal(modal) {
    modal.classList.add('visible');
}

function hideModal(modal) {
    modal.classList.remove('visible');
}

// Local Storage
function saveToLocalStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('notes');
    if (saved) {
        notes = JSON.parse(saved);
    }
    
    const savedCategories = localStorage.getItem('categories');
    if (savedCategories) {
        categories = JSON.parse(savedCategories);
        updateCategoryList();
    }
    
    loadSettings();
    loadTheme();
}

function saveCategoriesToLocalStorage() {
    localStorage.setItem('categories', JSON.stringify(categories));
}

// Utilities
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        if (hours === 0) {
            const minutes = Math.floor(diff / (1000 * 60));
            return minutes <= 1 ? 'Just now' : `${minutes} min ago`;
        }
        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else if (days === 1) {
        return 'Yesterday';
    } else if (days < 7) {
        return `${days} days ago`;
    } else {
        return date.toLocaleDateString();
    }
}

// Initialize category list
updateCategoryList();
