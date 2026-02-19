
const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const fileListContainer = document.getElementById('file-list-container');
const fileList = document.getElementById('file-list');

// Prevent default drag behaviors
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    uploadArea.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    console.log(`Event triggered: ${e.type}`); // Debugging
    e.preventDefault();
    e.stopPropagation();
}

// Highlight drop area when item is dragged over it
['dragenter', 'dragover'].forEach(eventName => {
    uploadArea.addEventListener(eventName, highlight, false);
});

['dragleave', 'drop'].forEach(eventName => {
    uploadArea.addEventListener(eventName, unhighlight, false);
});

function highlight(e) {
    uploadArea.classList.add('active');
}

function unhighlight(e) {
    uploadArea.classList.remove('active');
}

// Handle dropped files
uploadArea.addEventListener('drop', handleDrop, false);

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
}

// Handle selected files via input
browseBtn.addEventListener('click', () => fileInput.click()); // Click input when button is clicked

fileInput.addEventListener('change', function () {
    handleFiles(this.files);
});

// Click on upload area (background) should also trigger input, but avoiding double triggers if clicking button
uploadArea.addEventListener('click', (e) => {
    if (e.target !== browseBtn && e.target !== fileInput) {
        fileInput.click();
    }
});

function handleFiles(files) {
    if (files.length > 0) {
        fileListContainer.style.display = 'block';
        ([...files]).forEach(uploadFile);
    }
}

function uploadFile(file) {
    // 1. Validate File
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const isTypeValid = file.type.startsWith('image/') || validTypes.includes(file.type);
    const isSizeValid = file.size <= maxSize;

    // 2. Create UI Element
    const li = document.createElement('li');
    li.className = 'file-item';

    // Create preview
    let previewContent = '';
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = function () {
            const img = document.createElement('img');
            img.src = reader.result;
            li.querySelector('.file-preview').innerHTML = ''; // Clear icon
            li.querySelector('.file-preview').appendChild(img);
        }
        previewContent = '<i class="ph ph-image"></i>'; // Placeholder until loaded
    } else {
        previewContent = getFileIcon(file.type);
    }

    const uniqueId = 'file-' + Date.now() + Math.random().toString(36).substr(2, 9);

    li.innerHTML = `
        <div class="file-preview">${previewContent}</div>
        <div class="file-info">
            <div class="file-name" title="${file.name}">${file.name}</div>
            <div class="file-size">${formatBytes(file.size)}</div>
            <div class="progress-container">
                <div class="progress-bar" id="progress-${uniqueId}"></div>
            </div>
        </div>
        <div class="status-icon loading" id="status-${uniqueId}">
             <i class="ph ph-spinner"></i>
        </div>
    `;

    fileList.appendChild(li);

    // 3. Handle Validation Errors
    const statusIcon = document.getElementById(`status-${uniqueId}`);
    const progressBar = document.getElementById(`progress-${uniqueId}`);

    if (!isSizeValid) {
        showError(statusIcon, progressBar, 'File too large (> 5MB)');
        return;
    }

    // 4. Simulate Upload
    simulateUpload(progressBar, statusIcon, file);
}

function simulateUpload(progressBar, statusIcon, file) {
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 10 + 5; // Random increment
        if (progress > 100) progress = 100;

        progressBar.style.width = `${progress}%`;

        if (progress === 100) {
            clearInterval(interval);
            showSuccess(statusIcon, progressBar, file);
        }
    }, 200 + Math.random() * 300); // Random speed
}

function showSuccess(statusIcon, progressBar, file) {
    statusIcon.className = 'status-icon success';
    statusIcon.innerHTML = '<i class="ph ph-check-circle"></i>';

    // Replace progress bar with "Open File" link
    const progressContainer = progressBar.parentElement;
    const objectUrl = URL.createObjectURL(file);

    progressContainer.innerHTML = `<a href="${objectUrl}" target="_blank" class="open-file-link" title="Open ${file.name}">Open File <i class="ph ph-arrow-square-out"></i></a>`;

    // Style the link dynamically or rely on CSS
    const link = progressContainer.querySelector('a');
    link.style.textDecoration = 'none';
    link.style.color = 'var(--primary-color)';
    link.style.fontSize = '0.85rem';
    link.style.fontWeight = '500';
    link.style.display = 'inline-flex';
    link.style.alignItems = 'center';
    link.style.gap = '4px';
}

function showError(statusIcon, progressBar, message) {
    statusIcon.className = 'status-icon error';
    statusIcon.innerHTML = '<i class="ph ph-warning-circle"></i>';
    statusIcon.title = message;
    progressBar.style.backgroundColor = '#ef4444';
    progressBar.style.width = '100%';
}

function getFileIcon(type) {
    if (type.includes('pdf')) return '<i class="ph ph-file-pdf"></i>';
    if (type.includes('text')) return '<i class="ph ph-file-text"></i>';
    if (type.includes('video')) return '<i class="ph ph-film-strip"></i>';
    if (type.includes('audio')) return '<i class="ph ph-music-notes"></i>';
    if (type.includes('zip') || type.includes('compressed')) return '<i class="ph ph-file-zip"></i>';
    return '<i class="ph ph-file"></i>';
}

function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
