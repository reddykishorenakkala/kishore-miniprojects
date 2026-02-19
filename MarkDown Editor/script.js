// ===== Global State =====
let currentTheme = localStorage.getItem('theme') || 'light';
let currentContent = '';
let undoStack = [];
let redoStack = [];
let syncScroll = true;
let autoSaveInterval = null;

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initEditor();
    initToolbar();
    initSidebar();
    initModals();
    initKeyboardShortcuts();
    initFileHandling();
    initResize();
    loadAutoSave();
    setupAutoSave();
});

// ===== Theme Management =====
function initTheme() {
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-theme');
        document.querySelector('#themeToggle i').classList.replace('fa-moon', 'fa-sun');
    }
}

function toggleTheme() {
    if (currentTheme === 'light') {
        currentTheme = 'dark';
        document.body.classList.add('dark-theme');
        document.querySelector('#themeToggle i').classList.replace('fa-moon', 'fa-sun');
    } else {
        currentTheme = 'light';
        document.body.classList.remove('dark-theme');
        document.querySelector('#themeToggle i').classList.replace('fa-sun', 'fa-moon');
    }
    localStorage.setItem('theme', currentTheme);
    showToast('Theme changed to ' + currentTheme + ' mode');
}

// ===== Editor Initialization =====
function initEditor() {
    const editor = document.getElementById('markdownEditor');
    const preview = document.getElementById('preview');
    
    // Configure marked.js
    marked.setOptions({
        highlight: function(code, lang) {
            if (lang && hljs.getLanguage(lang)) {
                try {
                    return hljs.highlight(code, { language: lang }).value;
                } catch (err) {}
            }
            return hljs.highlightAuto(code).value;
        },
        breaks: true,
        gfm: true
    });
    
    // Initial render
    updatePreview();
    
    // Listen for input
    editor.addEventListener('input', () => {
        updatePreview();
        updateStats();
        updateCursorPosition();
        saveToUndoStack();
    });
    
    // Listen for scroll
    editor.addEventListener('scroll', () => {
        if (syncScroll) {
            syncPreviewScroll();
        }
    });
    
    // Listen for cursor position
    editor.addEventListener('click', updateCursorPosition);
    editor.addEventListener('keyup', updateCursorPosition);
}

// ===== Update Preview =====
function updatePreview() {
    const editor = document.getElementById('markdownEditor');
    const preview = document.getElementById('preview');
    const markdown = editor.value;
    
    try {
        const html = marked.parse(markdown);
        const cleanHtml = DOMPurify.sanitize(html);
        preview.innerHTML = cleanHtml;
        currentContent = markdown;
    } catch (error) {
        console.error('Markdown parsing error:', error);
    }
}

// ===== Update Stats =====
function updateStats() {
    const editor = document.getElementById('markdownEditor');
    const text = editor.value;
    
    // Word count
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    document.getElementById('wordCount').textContent = words.length + ' words';
    
    // Character count
    document.getElementById('charCount').textContent = text.length + ' characters';
    
    // Line count
    const lines = text.split('\n').length;
    document.getElementById('lineCount').textContent = lines + ' lines';
    
    // File size
    const bytes = new Blob([text]).size;
    document.getElementById('fileSize').textContent = formatFileSize(bytes);
}

// ===== Update Cursor Position =====
function updateCursorPosition() {
    const editor = document.getElementById('markdownEditor');
    const cursorPos = editor.selectionStart;
    const textBeforeCursor = editor.value.substring(0, cursorPos);
    const lines = textBeforeCursor.split('\n');
    const lineNumber = lines.length;
    const columnNumber = lines[lines.length - 1].length + 1;
    
    document.getElementById('cursorPosition').innerHTML = 
        `Ln ${lineNumber}, Col ${columnNumber}`;
}

// ===== Toolbar Actions =====
function initToolbar() {
    const toolButtons = document.querySelectorAll('.tool-btn[data-action]');
    
    toolButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            handleToolbarAction(action);
        });
    });
    
    // View mode buttons
    document.getElementById('splitViewBtn').addEventListener('click', () => setViewMode('split'));
    document.getElementById('editorViewBtn').addEventListener('click', () => setViewMode('editor'));
    document.getElementById('previewViewBtn').addEventListener('click', () => setViewMode('preview'));
    
    // Header buttons
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
    document.getElementById('newDocBtn').addEventListener('click', newDocument);
    document.getElementById('saveBtn').addEventListener('click', saveMarkdown);
    document.getElementById('exportHtmlBtn').addEventListener('click', exportHtml);
    document.getElementById('exportPdfBtn').addEventListener('click', exportPdf);
    document.getElementById('printBtn').addEventListener('click', printPreview);
    document.getElementById('openFileBtn').addEventListener('click', () => document.getElementById('fileInput').click());
    
    // Find & Replace
    document.getElementById('findReplaceBtn').addEventListener('click', toggleFindReplace);
    document.getElementById('closeFindPanel').addEventListener('click', () => {
        document.getElementById('findReplacePanel').classList.remove('active');
    });
    
    document.getElementById('findNextBtn').addEventListener('click', findNext);
    document.getElementById('findPrevBtn').addEventListener('click', findPrev);
    document.getElementById('replaceBtn').addEventListener('click', replace);
    document.getElementById('replaceAllBtn').addEventListener('click', replaceAll);
    
    // Preview controls
    document.getElementById('syncScrollBtn').addEventListener('click', toggleSyncScroll);
    document.getElementById('copyHtmlBtn').addEventListener('click', copyHtml);
}

// ===== Handle Toolbar Actions =====
function handleToolbarAction(action) {
    const editor = document.getElementById('markdownEditor');
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const selectedText = editor.value.substring(start, end);
    let replacement = '';
    
    switch(action) {
        case 'bold':
            replacement = `**${selectedText || 'bold text'}**`;
            break;
        case 'italic':
            replacement = `*${selectedText || 'italic text'}*`;
            break;
        case 'strikethrough':
            replacement = `~~${selectedText || 'strikethrough text'}~~`;
            break;
        case 'code':
            replacement = `\`${selectedText || 'code'}\``;
            break;
        case 'h1':
            replacement = `# ${selectedText || 'Heading 1'}`;
            break;
        case 'h2':
            replacement = `## ${selectedText || 'Heading 2'}`;
            break;
        case 'h3':
            replacement = `### ${selectedText || 'Heading 3'}`;
            break;
        case 'ul':
            replacement = `- ${selectedText || 'List item'}`;
            break;
        case 'ol':
            replacement = `1. ${selectedText || 'List item'}`;
            break;
        case 'checklist':
            replacement = `- [ ] ${selectedText || 'Task item'}`;
            break;
        case 'link':
            openModal('linkModal');
            return;
        case 'image':
            openModal('imageModal');
            return;
        case 'table':
            openModal('tableModal');
            return;
        case 'codeblock':
            replacement = `\`\`\`javascript\n${selectedText || 'code here'}\n\`\`\``;
            break;
        case 'quote':
            replacement = `> ${selectedText || 'Quote text'}`;
            break;
        case 'undo':
            undo();
            return;
        case 'redo':
            redo();
            return;
    }
    
    insertText(replacement);
}

// ===== Insert Text =====
function insertText(text) {
    const editor = document.getElementById('markdownEditor');
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    
    editor.value = editor.value.substring(0, start) + text + editor.value.substring(end);
    editor.focus();
    editor.selectionStart = editor.selectionEnd = start + text.length;
    
    updatePreview();
    updateStats();
    saveToUndoStack();
}

// ===== View Mode =====
function setViewMode(mode) {
    const editorWrapper = document.getElementById('editorWrapper');
    const previewWrapper = document.getElementById('previewWrapper');
    const resizeHandle = document.getElementById('resizeHandle');
    
    // Remove active states
    document.querySelectorAll('[id$="ViewBtn"]').forEach(btn => {
        btn.removeAttribute('data-active');
    });
    
    switch(mode) {
        case 'split':
            editorWrapper.classList.remove('hidden');
            previewWrapper.classList.remove('hidden');
            resizeHandle.classList.remove('hidden');
            document.getElementById('splitViewBtn').setAttribute('data-active', 'true');
            break;
        case 'editor':
            editorWrapper.classList.remove('hidden');
            previewWrapper.classList.add('hidden');
            resizeHandle.classList.add('hidden');
            document.getElementById('editorViewBtn').setAttribute('data-active', 'true');
            break;
        case 'preview':
            editorWrapper.classList.add('hidden');
            previewWrapper.classList.remove('hidden');
            resizeHandle.classList.add('hidden');
            document.getElementById('previewViewBtn').setAttribute('data-active', 'true');
            break;
    }
}

// ===== Sidebar =====
function initSidebar() {
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('collapsed');
    });
    
    // Template buttons
    document.querySelectorAll('.template-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const template = btn.getAttribute('data-template');
            loadTemplate(template);
        });
    });
}

// ===== Load Template =====
function loadTemplate(templateName) {
    const templates = {
        readme: `# Project Name

## Description
A brief description of your project.

## Installation
\`\`\`bash
npm install project-name
\`\`\`

## Usage
\`\`\`javascript
import { feature } from 'project-name';
\`\`\`

## Features
- Feature 1
- Feature 2
- Feature 3

## Contributing
Pull requests are welcome!

## License
MIT`,
        
        blog: `# Blog Post Title

*Published on ${new Date().toLocaleDateString()}*

## Introduction
Start with an engaging introduction...

## Main Content
Your main content here...

### Subheading
More details...

## Conclusion
Wrap up your thoughts...

---
*Tags: #markdown #blog #writing*`,
        
        documentation: `# Documentation

## Table of Contents
1. [Getting Started](#getting-started)
2. [API Reference](#api-reference)
3. [Examples](#examples)

## Getting Started
Introduction to the documentation...

### Prerequisites
- Item 1
- Item 2

## API Reference

### Function Name
\`\`\`javascript
function example(param) {
  // code
}
\`\`\`

**Parameters:**
- \`param\` (string): Description

**Returns:** Description

## Examples
Example usage...`,
        
        todo: `# To-Do List

## Today
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

## This Week
- [ ] Important task
- [ ] Review code
- [ ] Write documentation

## Completed
- [x] Finished task
- [x] Another completed task`
    };
    
    const editor = document.getElementById('markdownEditor');
    editor.value = templates[templateName] || '';
    updatePreview();
    updateStats();
    showToast(`Loaded ${templateName} template`);
}

// ===== Modals =====
function initModals() {
    // Close modal on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Close buttons
    document.querySelectorAll('.modal-close, .btn-secondary').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = btn.getAttribute('data-modal');
            if (modalId) closeModal(modalId);
        });
    });
    
    // Link modal
    document.getElementById('insertLinkBtn').addEventListener('click', insertLink);
    
    // Image modal
    document.getElementById('insertImageBtn').addEventListener('click', insertImage);
    document.getElementById('imageUpload').addEventListener('change', handleImageUpload);
    
    // Table modal
    document.getElementById('insertTableBtn').addEventListener('click', insertTable);
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function insertLink() {
    const text = document.getElementById('linkText').value;
    const url = document.getElementById('linkUrl').value;
    
    if (url) {
        const markdown = `[${text || 'link text'}](${url})`;
        insertText(markdown);
        closeModal('linkModal');
        document.getElementById('linkText').value = '';
        document.getElementById('linkUrl').value = '';
    }
}

function insertImage() {
    const alt = document.getElementById('imageAlt').value;
    const url = document.getElementById('imageUrl').value;
    
    if (url) {
        const markdown = `![${alt || 'image'}](${url})`;
        insertText(markdown);
        closeModal('imageModal');
        document.getElementById('imageAlt').value = '';
        document.getElementById('imageUrl').value = '';
    }
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
            document.getElementById('imageUrl').value = event.target.result;
            showToast('Image loaded (base64)');
        };
        reader.readAsDataURL(file);
    }
}

function insertTable() {
    const rows = parseInt(document.getElementById('tableRows').value);
    const cols = parseInt(document.getElementById('tableCols').value);
    
    let table = '\n';
    
    // Header row
    table += '| ' + Array(cols).fill('Header').join(' | ') + ' |\n';
    
    // Separator
    table += '| ' + Array(cols).fill('---').join(' | ') + ' |\n';
    
    // Data rows
    for (let i = 0; i < rows; i++) {
        table += '| ' + Array(cols).fill('Cell').join(' | ') + ' |\n';
    }
    
    insertText(table);
    closeModal('tableModal');
}

// ===== Keyboard Shortcuts =====
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + B - Bold
        if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
            e.preventDefault();
            handleToolbarAction('bold');
        }
        
        // Ctrl/Cmd + I - Italic
        if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
            e.preventDefault();
            handleToolbarAction('italic');
        }
        
        // Ctrl/Cmd + K - Link
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            openModal('linkModal');
        }
        
        // Ctrl/Cmd + S - Save
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveMarkdown();
        }
        
        // Ctrl/Cmd + F - Find
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            toggleFindReplace();
        }
        
        // Ctrl/Cmd + Z - Undo
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
            e.preventDefault();
            undo();
        }
        
        // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z - Redo
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
            e.preventDefault();
            redo();
        }
    });
}

// ===== Undo/Redo =====
function saveToUndoStack() {
    const editor = document.getElementById('markdownEditor');
    if (undoStack.length === 0 || undoStack[undoStack.length - 1] !== editor.value) {
        undoStack.push(editor.value);
        if (undoStack.length > 100) undoStack.shift();
        redoStack = [];
    }
}

function undo() {
    if (undoStack.length > 1) {
        const current = undoStack.pop();
        redoStack.push(current);
        const previous = undoStack[undoStack.length - 1];
        document.getElementById('markdownEditor').value = previous;
        updatePreview();
        updateStats();
        showToast('Undo');
    }
}

function redo() {
    if (redoStack.length > 0) {
        const next = redoStack.pop();
        undoStack.push(next);
        document.getElementById('markdownEditor').value = next;
        updatePreview();
        updateStats();
        showToast('Redo');
    }
}

// ===== Find & Replace =====
function toggleFindReplace() {
    const panel = document.getElementById('findReplacePanel');
    panel.classList.toggle('active');
    if (panel.classList.contains('active')) {
        document.getElementById('findInput').focus();
    }
}

function findNext() {
    const editor = document.getElementById('markdownEditor');
    const searchText = document.getElementById('findInput').value;
    if (!searchText) return;
    
    const content = editor.value;
    const start = editor.selectionEnd;
    const index = content.indexOf(searchText, start);
    
    if (index !== -1) {
        editor.focus();
        editor.setSelectionRange(index, index + searchText.length);
    } else {
        showToast('No more matches found');
    }
}

function findPrev() {
    const editor = document.getElementById('markdownEditor');
    const searchText = document.getElementById('findInput').value;
    if (!searchText) return;
    
    const content = editor.value;
    const start = editor.selectionStart - 1;
    const index = content.lastIndexOf(searchText, start);
    
    if (index !== -1) {
        editor.focus();
        editor.setSelectionRange(index, index + searchText.length);
    } else {
        showToast('No previous matches found');
    }
}

function replace() {
    const editor = document.getElementById('markdownEditor');
    const searchText = document.getElementById('findInput').value;
    const replaceText = document.getElementById('replaceInput').value;
    
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const selectedText = editor.value.substring(start, end);
    
    if (selectedText === searchText) {
        editor.value = editor.value.substring(0, start) + replaceText + editor.value.substring(end);
        updatePreview();
        updateStats();
        showToast('Replaced');
    }
}

function replaceAll() {
    const editor = document.getElementById('markdownEditor');
    const searchText = document.getElementById('findInput').value;
    const replaceText = document.getElementById('replaceInput').value;
    
    if (!searchText) return;
    
    const count = (editor.value.match(new RegExp(searchText, 'g')) || []).length;
    editor.value = editor.value.replaceAll(searchText, replaceText);
    updatePreview();
    updateStats();
    showToast(`Replaced ${count} occurrences`);
}

// ===== File Handling =====
function initFileHandling() {
    document.getElementById('fileInput').addEventListener('change', openFile);
}

function newDocument() {
    if (confirm('Create a new document? Unsaved changes will be lost.')) {
        document.getElementById('markdownEditor').value = '';
        document.getElementById('documentTitle').value = 'Untitled Document';
        updatePreview();
        updateStats();
        showToast('New document created');
    }
}

function openFile(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            document.getElementById('markdownEditor').value = event.target.result;
            document.getElementById('documentTitle').value = file.name.replace(/\.[^/.]+$/, '');
            updatePreview();
            updateStats();
            showToast('File opened: ' + file.name);
        };
        reader.readAsText(file);
    }
}

function saveMarkdown() {
    const content = document.getElementById('markdownEditor').value;
    const filename = document.getElementById('documentTitle').value + '.md';
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    
    updateLastSaved();
    showToast('Saved as ' + filename);
}

function exportHtml() {
    const preview = document.getElementById('preview');
    const title = document.getElementById('documentTitle').value;
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #333; }
        h1 { border-bottom: 2px solid #eee; padding-bottom: 10px; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
        pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
        blockquote { border-left: 4px solid #6366f1; padding-left: 20px; color: #666; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background: #f4f4f4; }
    </style>
</head>
<body>
    ${preview.innerHTML}
</body>
</html>`;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = title + '.html';
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('Exported as HTML');
}

function exportPdf() {
    const preview = document.getElementById('preview');
    const title = document.getElementById('documentTitle').value;
    
    const opt = {
        margin: 1,
        filename: title + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(preview).save();
    showToast('Exporting to PDF...');
}

function printPreview() {
    window.print();
}

// ===== Sync Scroll =====
function toggleSyncScroll() {
    syncScroll = !syncScroll;
    const btn = document.getElementById('syncScrollBtn');
    
    if (syncScroll) {
        btn.setAttribute('data-active', 'true');
        showToast('Sync scroll enabled');
    } else {
        btn.removeAttribute('data-active');
        showToast('Sync scroll disabled');
    }
}

function syncPreviewScroll() {
    const editor = document.getElementById('markdownEditor');
    const preview = document.getElementById('preview');
    
    const editorScroll = editor.scrollTop / (editor.scrollHeight - editor.clientHeight);
    preview.scrollTop = editorScroll * (preview.scrollHeight - preview.clientHeight);
}

// ===== Copy HTML =====
function copyHtml() {
    const preview = document.getElementById('preview');
    const html = preview.innerHTML;
    
    navigator.clipboard.writeText(html).then(() => {
        showToast('HTML copied to clipboard');
    }).catch(() => {
        showToast('Failed to copy HTML');
    });
}

// ===== Resize Handle =====
function initResize() {
    const resizeHandle = document.getElementById('resizeHandle');
    const editorWrapper = document.getElementById('editorWrapper');
    const previewWrapper = document.getElementById('previewWrapper');
    
    let isResizing = false;
    
    resizeHandle.addEventListener('mousedown', (e) => {
        isResizing = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isResizing) return;
        
        const containerRect = document.getElementById('editorContainer').getBoundingClientRect();
        const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
        
        if (newWidth > 20 && newWidth < 80) {
            editorWrapper.style.flex = `0 0 ${newWidth}%`;
            previewWrapper.style.flex = `0 0 ${100 - newWidth}%`;
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }
    });
}

// ===== Fullscreen =====
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
        document.getElementById('fullscreenBtn').innerHTML = '<i class="fas fa-compress"></i>';
    } else {
        document.exitFullscreen();
        document.getElementById('fullscreenBtn').innerHTML = '<i class="fas fa-expand"></i>';
    }
}

// ===== Auto Save =====
function setupAutoSave() {
    autoSaveInterval = setInterval(() => {
        const content = document.getElementById('markdownEditor').value;
        localStorage.setItem('autoSaveContent', content);
        localStorage.setItem('autoSaveTime', new Date().toISOString());
        updateLastSaved();
    }, 30000); // Save every 30 seconds
}

function loadAutoSave() {
    const savedContent = localStorage.getItem('autoSaveContent');
    if (savedContent) {
        const savedTime = localStorage.getItem('autoSaveTime');
        if (confirm('Found auto-saved content from ' + new Date(savedTime).toLocaleString() + '. Load it?')) {
            document.getElementById('markdownEditor').value = savedContent;
            updatePreview();
            updateStats();
        }
    }
}

function updateLastSaved() {
    const now = new Date();
    document.getElementById('lastSaved').innerHTML = 
        `<i class="fas fa-clock"></i> Saved at ${now.toLocaleTimeString()}`;
}

// ===== Utility Functions =====
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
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

// ===== Cleanup on unload =====
window.addEventListener('beforeunload', (e) => {
    const content = document.getElementById('markdownEditor').value;
    if (content && content !== currentContent) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// ===== Export for debugging =====
window.markdownEditor = {
    toggleTheme,
    saveMarkdown,
    exportHtml,
    exportPdf,
    showToast
};

console.log('%c✨ Markdown Editor Pro Loaded! ✨', 'color: #6366f1; font-size: 16px; font-weight: bold;');
console.log('%cReady to write amazing markdown!', 'color: #8b5cf6; font-size: 12px;');
