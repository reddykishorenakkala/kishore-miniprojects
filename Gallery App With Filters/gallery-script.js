// App State
let images = [];
let currentFilter = 'all';
let currentCategory = null;
let currentColorFilter = 'all';
let viewMode = 'grid';
let selectionMode = false;
let selectedImages = [];
let currentLightboxIndex = 0;
let searchQuery = '';
let sortBy = 'recent';
let slideshowInterval = null;
let slideshowPlaying = false;

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const uploadBtn = document.getElementById('uploadBtn');
const emptyUploadBtn = document.getElementById('emptyUploadBtn');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const colorBtns = document.querySelectorAll('.color-btn');
const sortBySelect = document.getElementById('sortBy');
const viewBtns = document.querySelectorAll('.view-btn');
const gridToggle = document.getElementById('gridToggle');

const galleryGrid = document.getElementById('galleryGrid');
const emptyState = document.getElementById('emptyState');
const galleryTitle = document.getElementById('galleryTitle');

const selectModeBtn = document.getElementById('selectModeBtn');
const selectionActions = document.getElementById('selectionActions');
const cancelSelectBtn = document.getElementById('cancelSelectBtn');
const downloadSelectedBtn = document.getElementById('downloadSelectedBtn');
const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
const favoriteSelectedBtn = document.getElementById('favoriteSelectedBtn');
const selectedCount = document.getElementById('selectedCount');

const slideshowBtn = document.getElementById('slideshowBtn');

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const closeLightbox = document.getElementById('closeLightbox');
const prevImage = document.getElementById('prevImage');
const nextImage = document.getElementById('nextImage');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxCategory = document.getElementById('lightboxCategory');
const lightboxSize = document.getElementById('lightboxSize');
const lightboxDate = document.getElementById('lightboxDate');
const lightboxFavorite = document.getElementById('lightboxFavorite');
const lightboxDownload = document.getElementById('lightboxDownload');
const lightboxShare = document.getElementById('lightboxShare');
const lightboxDelete = document.getElementById('lightboxDelete');

// Upload Modal
const uploadModal = document.getElementById('uploadModal');
const closeUploadModal = document.getElementById('closeUploadModal');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const uploadArea = document.getElementById('uploadArea');
const uploadPreview = document.getElementById('uploadPreview');

// Details Modal
const detailsModal = document.getElementById('detailsModal');
const closeDetailsModal = document.getElementById('closeDetailsModal');
const detailName = document.getElementById('detailName');
const detailCategory = document.getElementById('detailCategory');
const detailColor = document.getElementById('detailColor');
const detailTags = document.getElementById('detailTags');
const saveDetailsBtn = document.getElementById('saveDetailsBtn');
const cancelDetailsBtn = document.getElementById('cancelDetailsBtn');

// Delete Modal
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// Slideshow
const slideshowModal = document.getElementById('slideshowModal');
const slideshowImage = document.getElementById('slideshowImage');
const closeSlideshowBtn = document.getElementById('closeSlideshowBtn');
const slideshowPrev = document.getElementById('slideshowPrev');
const slideshowNext = document.getElementById('slideshowNext');
const slideshowPlayPause = document.getElementById('slideshowPlayPause');
const slideshowCounter = document.getElementById('slideshowCounter');

let currentImageId = null;
let currentDetailsImageId = null;

// Initialize
loadFromLocalStorage();
renderGallery();
updateCounts();
setupEventListeners();
loadTheme();

// Event Listeners
function setupEventListeners() {
    // Theme
    themeToggle.addEventListener('click', toggleTheme);
    
    // Upload
    uploadBtn.addEventListener('click', () => showModal(uploadModal));
    emptyUploadBtn.addEventListener('click', () => showModal(uploadModal));
    closeUploadModal.addEventListener('click', () => hideModal(uploadModal));
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // Search
    searchInput.addEventListener('input', handleSearch);
    
    // Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            currentCategory = btn.dataset.filter !== 'all' && btn.dataset.filter !== 'favorites' ? btn.dataset.filter : null;
            updateGalleryTitle();
            renderGallery();
        });
    });
    
    // Color filters
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentColorFilter = btn.dataset.color;
            renderGallery();
        });
    });
    
    // Sort
    sortBySelect.addEventListener('change', (e) => {
        sortBy = e.target.value;
        renderGallery();
    });
    
    // View modes
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            viewMode = btn.dataset.view;
            renderGallery();
        });
    });
    
    gridToggle.addEventListener('click', () => {
        const currentIndex = Array.from(viewBtns).findIndex(btn => btn.classList.contains('active'));
        const nextIndex = (currentIndex + 1) % viewBtns.length;
        viewBtns[currentIndex].classList.remove('active');
        viewBtns[nextIndex].classList.add('active');
        viewMode = viewBtns[nextIndex].dataset.view;
        renderGallery();
    });
    
    // Selection mode
    selectModeBtn.addEventListener('click', toggleSelectionMode);
    cancelSelectBtn.addEventListener('click', cancelSelection);
    downloadSelectedBtn.addEventListener('click', downloadSelected);
    deleteSelectedBtn.addEventListener('click', deleteSelected);
    favoriteSelectedBtn.addEventListener('click', favoriteSelected);
    
    // Slideshow
    slideshowBtn.addEventListener('click', startSlideshow);
    closeSlideshowBtn.addEventListener('click', closeSlideshow);
    slideshowPrev.addEventListener('click', prevSlide);
    slideshowNext.addEventListener('click', nextSlide);
    slideshowPlayPause.addEventListener('click', toggleSlideshowPlay);
    
    // Lightbox
    closeLightbox.addEventListener('click', () => hideModal(lightbox));
    prevImage.addEventListener('click', showPrevImage);
    nextImage.addEventListener('click', showNextImage);
    lightboxFavorite.addEventListener('click', toggleLightboxFavorite);
    lightboxDownload.addEventListener('click', downloadLightboxImage);
    lightboxShare.addEventListener('click', shareLightboxImage);
    lightboxDelete.addEventListener('click', deleteLightboxImage);
    
    // Details Modal
    closeDetailsModal.addEventListener('click', () => hideModal(detailsModal));
    cancelDetailsBtn.addEventListener('click', () => hideModal(detailsModal));
    saveDetailsBtn.addEventListener('click', saveImageDetails);
    
    // Delete Modal
    confirmDeleteBtn.addEventListener('click', confirmDelete);
    cancelDeleteBtn.addEventListener('click', () => hideModal(deleteModal));
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('active')) {
            if (e.key === 'ArrowLeft') showPrevImage();
            if (e.key === 'ArrowRight') showNextImage();
            if (e.key === 'Escape') hideModal(lightbox);
        }
        
        if (slideshowModal.classList.contains('active')) {
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'ArrowRight') nextSlide();
            if (e.key === ' ') toggleSlideshowPlay();
            if (e.key === 'Escape') closeSlideshow();
        }
    });
}

// Image Upload
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    processFiles(files);
}

function processFiles(files) {
    uploadPreview.innerHTML = '';
    
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
            const image = {
                id: id,
                name: file.name,
                src: e.target.result,
                category: 'nature',
                color: '',
                tags: [],
                favorite: false,
                size: file.size,
                date: new Date().toISOString()
            };
            
            images.unshift(image);
            saveToLocalStorage();
            
            // Show preview
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `<img src="${e.target.result}" alt="${file.name}" class="preview-image">`;
            uploadPreview.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });
    
    setTimeout(() => {
        hideModal(uploadModal);
        renderGallery();
        updateCounts();
    }, 500);
}

// Gallery Rendering
function renderGallery() {
    let filteredImages = [...images];
    
    // Apply category filter
    if (currentFilter === 'favorites') {
        filteredImages = filteredImages.filter(img => img.favorite);
    } else if (currentCategory) {
        filteredImages = filteredImages.filter(img => img.category === currentCategory);
    }
    
    // Apply color filter
    if (currentColorFilter !== 'all') {
        filteredImages = filteredImages.filter(img => img.color === currentColorFilter);
    }
    
    // Apply search
    if (searchQuery) {
        filteredImages = filteredImages.filter(img => 
            img.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            img.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }
    
    // Sort
    filteredImages.sort((a, b) => {
        switch(sortBy) {
            case 'oldest':
                return new Date(a.date) - new Date(b.date);
            case 'name':
                return a.name.localeCompare(b.name);
            case 'name-desc':
                return b.name.localeCompare(a.name);
            case 'size':
                return b.size - a.size;
            default: // recent
                return new Date(b.date) - new Date(a.date);
        }
    });
    
    // Render
    galleryGrid.innerHTML = '';
    galleryGrid.className = 'gallery-grid';
    
    if (viewMode === 'masonry') {
        galleryGrid.classList.add('masonry-view');
    } else if (viewMode === 'list') {
        galleryGrid.classList.add('list-view');
    }
    
    if (filteredImages.length === 0) {
        emptyState.classList.add('visible');
        return;
    }
    
    emptyState.classList.remove('visible');
    
    filteredImages.forEach((image, index) => {
        const item = createGalleryItem(image, index);
        galleryGrid.appendChild(item);
    });
}

function createGalleryItem(image, index) {
    const item = document.createElement('div');
    item.className = `gallery-item ${viewMode === 'list' ? 'list-view' : ''} ${selectionMode ? 'selecting' : ''}`;
    item.dataset.id = image.id;
    
    if (selectedImages.includes(image.id)) {
        item.classList.add('selected');
    }
    
    const colorTag = image.color ? `<div class="color-tag" style="background: ${getColorHex(image.color)};"></div>` : '';
    
    const checkbox = selectionMode ? '<div class="checkbox-overlay">✓</div>' : '';
    
    item.innerHTML = `
        ${checkbox}
        <div class="image-wrapper">
            <img src="${image.src}" alt="${image.name}" class="gallery-image">
            ${colorTag}
            <div class="image-overlay">
                <div class="image-title">${image.name}</div>
                <div class="image-meta">${getCategoryIcon(image.category)} ${image.category} • ${formatFileSize(image.size)}</div>
            </div>
            <div class="image-actions">
                <button class="action-btn favorite ${image.favorite ? 'active' : ''}" onclick="toggleFavorite('${image.id}', event)">
                    ${image.favorite ? '★' : '☆'}
                </button>
                <button class="action-btn" onclick="showImageDetails('${image.id}', event)">⚙️</button>
            </div>
        </div>
        ${viewMode === 'list' ? `
        <div class="image-info">
            <div>
                <div class="image-title">${image.name}</div>
                <div class="image-meta">${getCategoryIcon(image.category)} ${image.category} • ${formatFileSize(image.size)} • ${formatDate(image.date)}</div>
            </div>
            <div class="image-actions">
                <button class="action-btn favorite ${image.favorite ? 'active' : ''}" onclick="toggleFavorite('${image.id}', event)">
                    ${image.favorite ? '★' : '☆'}
                </button>
                <button class="action-btn" onclick="showImageDetails('${image.id}', event)">⚙️</button>
                <button class="action-btn" onclick="downloadImage('${image.id}', event)">💾</button>
                <button class="action-btn" onclick="deleteImagePrompt('${image.id}', event)">🗑️</button>
            </div>
        </div>
        ` : ''}
    `;
    
    // Click handler
    if (selectionMode) {
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.action-btn')) {
                toggleImageSelection(image.id);
            }
        });
    } else {
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.action-btn') && !e.target.closest('.image-actions')) {
                openLightbox(index);
            }
        });
    }
    
    return item;
}

// Selection Mode
function toggleSelectionMode() {
    selectionMode = !selectionMode;
    selectedImages = [];
    
    if (selectionMode) {
        selectModeBtn.innerHTML = '<span>✕</span> Cancel Select';
        selectionActions.classList.add('active');
    } else {
        selectModeBtn.innerHTML = '<span>☑️</span> Select Mode';
        selectionActions.classList.remove('active');
    }
    
    renderGallery();
    updateSelectedCount();
}

function cancelSelection() {
    selectionMode = false;
    selectedImages = [];
    selectModeBtn.innerHTML = '<span>☑️</span> Select Mode';
    selectionActions.classList.remove('active');
    renderGallery();
}

function toggleImageSelection(id) {
    if (selectedImages.includes(id)) {
        selectedImages = selectedImages.filter(imgId => imgId !== id);
    } else {
        selectedImages.push(id);
    }
    
    const item = document.querySelector(`[data-id="${id}"]`);
    item.classList.toggle('selected');
    updateSelectedCount();
}

function updateSelectedCount() {
    selectedCount.textContent = `${selectedImages.length} selected`;
}

function downloadSelected() {
    selectedImages.forEach(id => {
        const image = images.find(img => img.id === id);
        if (image) {
            const link = document.createElement('a');
            link.href = image.src;
            link.download = image.name;
            link.click();
        }
    });
}

function deleteSelected() {
    if (confirm(`Delete ${selectedImages.length} images?`)) {
        images = images.filter(img => !selectedImages.includes(img.id));
        saveToLocalStorage();
        cancelSelection();
        renderGallery();
        updateCounts();
    }
}

function favoriteSelected() {
    selectedImages.forEach(id => {
        const image = images.find(img => img.id === id);
        if (image) image.favorite = true;
    });
    saveToLocalStorage();
    renderGallery();
    updateCounts();
}

// Lightbox
function openLightbox(index) {
    const filteredImages = getFilteredImages();
    currentLightboxIndex = index;
    const image = filteredImages[index];
    
    lightboxImage.src = image.src;
    lightboxTitle.textContent = image.name;
    lightboxCategory.textContent = `${getCategoryIcon(image.category)} ${image.category}`;
    lightboxSize.textContent = formatFileSize(image.size);
    lightboxDate.textContent = formatDate(image.date);
    lightboxFavorite.innerHTML = `<span>${image.favorite ? '★' : '☆'}</span>`;
    
    currentImageId = image.id;
    showModal(lightbox);
}

function showPrevImage() {
    const filteredImages = getFilteredImages();
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredImages.length) % filteredImages.length;
    openLightbox(currentLightboxIndex);
}

function showNextImage() {
    const filteredImages = getFilteredImages();
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredImages.length;
    openLightbox(currentLightboxIndex);
}

function toggleLightboxFavorite() {
    const image = images.find(img => img.id === currentImageId);
    if (image) {
        image.favorite = !image.favorite;
        lightboxFavorite.innerHTML = `<span>${image.favorite ? '★' : '☆'}</span>`;
        saveToLocalStorage();
        renderGallery();
        updateCounts();
    }
}

function downloadLightboxImage() {
    const image = images.find(img => img.id === currentImageId);
    if (image) {
        const link = document.createElement('a');
        link.href = image.src;
        link.download = image.name;
        link.click();
    }
}

function shareLightboxImage() {
    const image = images.find(img => img.id === currentImageId);
    if (image) {
        if (navigator.share) {
            fetch(image.src)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], image.name, { type: blob.type });
                    navigator.share({
                        files: [file],
                        title: image.name
                    });
                });
        } else {
            alert('Share not supported on this browser');
        }
    }
}

function deleteLightboxImage() {
    currentImageId = images.find(img => img.id === currentImageId)?.id;
    hideModal(lightbox);
    showModal(deleteModal);
}

// Image Actions
function toggleFavorite(id, event) {
    event.stopPropagation();
    const image = images.find(img => img.id === id);
    if (image) {
        image.favorite = !image.favorite;
        saveToLocalStorage();
        renderGallery();
        updateCounts();
    }
}

function showImageDetails(id, event) {
    event.stopPropagation();
    const image = images.find(img => img.id === id);
    if (image) {
        currentDetailsImageId = id;
        detailName.value = image.name;
        detailCategory.value = image.category;
        detailColor.value = image.color || '';
        detailTags.value = image.tags.join(', ');
        showModal(detailsModal);
    }
}

function saveImageDetails() {
    const image = images.find(img => img.id === currentDetailsImageId);
    if (image) {
        image.name = detailName.value;
        image.category = detailCategory.value;
        image.color = detailColor.value;
        image.tags = detailTags.value.split(',').map(t => t.trim()).filter(t => t);
        saveToLocalStorage();
        renderGallery();
        updateCounts();
        hideModal(detailsModal);
    }
}

function downloadImage(id, event) {
    event.stopPropagation();
    const image = images.find(img => img.id === id);
    if (image) {
        const link = document.createElement('a');
        link.href = image.src;
        link.download = image.name;
        link.click();
    }
}

function deleteImagePrompt(id, event) {
    event.stopPropagation();
    currentImageId = id;
    showModal(deleteModal);
}

function confirmDelete() {
    images = images.filter(img => img.id !== currentImageId);
    saveToLocalStorage();
    hideModal(deleteModal);
    renderGallery();
    updateCounts();
}

// Slideshow
function startSlideshow() {
    const filteredImages = getFilteredImages();
    if (filteredImages.length === 0) return;
    
    currentLightboxIndex = 0;
    updateSlideshow();
    showModal(slideshowModal);
    slideshowPlaying = true;
    startSlideshowAutoPlay();
}

function updateSlideshow() {
    const filteredImages = getFilteredImages();
    const image = filteredImages[currentLightboxIndex];
    slideshowImage.src = image.src;
    slideshowCounter.textContent = `${currentLightboxIndex + 1} / ${filteredImages.length}`;
}

function prevSlide() {
    const filteredImages = getFilteredImages();
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredImages.length) % filteredImages.length;
    updateSlideshow();
}

function nextSlide() {
    const filteredImages = getFilteredImages();
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredImages.length;
    updateSlideshow();
}

function toggleSlideshowPlay() {
    slideshowPlaying = !slideshowPlaying;
    slideshowPlayPause.textContent = slideshowPlaying ? '⏸️' : '▶️';
    
    if (slideshowPlaying) {
        startSlideshowAutoPlay();
    } else {
        stopSlideshowAutoPlay();
    }
}

function startSlideshowAutoPlay() {
    stopSlideshowAutoPlay();
    slideshowInterval = setInterval(() => {
        if (slideshowPlaying) {
            nextSlide();
        }
    }, 3000);
}

function stopSlideshowAutoPlay() {
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
}

function closeSlideshow() {
    stopSlideshowAutoPlay();
    hideModal(slideshowModal);
}

// Search
function handleSearch() {
    searchQuery = searchInput.value;
    renderGallery();
}

// Theme
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.querySelector('span').textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.querySelector('span').textContent = '☀️';
    }
}

// Utilities
function getFilteredImages() {
    let filtered = [...images];
    
    if (currentFilter === 'favorites') {
        filtered = filtered.filter(img => img.favorite);
    } else if (currentCategory) {
        filtered = filtered.filter(img => img.category === currentCategory);
    }
    
    if (currentColorFilter !== 'all') {
        filtered = filtered.filter(img => img.color === currentColorFilter);
    }
    
    if (searchQuery) {
        filtered = filtered.filter(img => 
            img.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            img.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }
    
    return filtered;
}

function updateCounts() {
    document.getElementById('countAll').textContent = images.length;
    document.getElementById('countNature').textContent = images.filter(i => i.category === 'nature').length;
    document.getElementById('countArchitecture').textContent = images.filter(i => i.category === 'architecture').length;
    document.getElementById('countAnimals').textContent = images.filter(i => i.category === 'animals').length;
    document.getElementById('countFood').textContent = images.filter(i => i.category === 'food').length;
    document.getElementById('countTravel').textContent = images.filter(i => i.category === 'travel').length;
    document.getElementById('countPeople').textContent = images.filter(i => i.category === 'people').length;
    document.getElementById('countTechnology').textContent = images.filter(i => i.category === 'technology').length;
    document.getElementById('countFavorites').textContent = images.filter(i => i.favorite).length;
    
    document.getElementById('totalImages').textContent = images.length;
    const totalSize = images.reduce((sum, img) => sum + img.size, 0);
    document.getElementById('totalSize').textContent = formatFileSize(totalSize);
}

function updateGalleryTitle() {
    const titles = {
        'all': 'All Images',
        'favorites': 'Favorite Images',
        'nature': '🌿 Nature',
        'architecture': '🏛️ Architecture',
        'animals': '🐾 Animals',
        'food': '🍔 Food',
        'travel': '✈️ Travel',
        'people': '👥 People',
        'technology': '💻 Technology'
    };
    
    galleryTitle.textContent = titles[currentFilter] || titles[currentCategory] || 'All Images';
}

function getCategoryIcon(category) {
    const icons = {
        nature: '🌿',
        architecture: '🏛️',
        animals: '🐾',
        food: '🍔',
        travel: '✈️',
        people: '👥',
        technology: '💻'
    };
    return icons[category] || '🖼️';
}

function getColorHex(color) {
    const colors = {
        red: '#ef4444',
        orange: '#f97316',
        yellow: '#eab308',
        green: '#22c55e',
        blue: '#3b82f6',
        purple: '#a855f7',
        pink: '#ec4899',
        black: '#1f2937'
    };
    return colors[color] || '#ffffff';
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
}

function showModal(modal) {
    modal.classList.add('active');
}

function hideModal(modal) {
    modal.classList.remove('active');
}

function saveToLocalStorage() {
    localStorage.setItem('galleryImages', JSON.stringify(images));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('galleryImages');
    if (saved) {
        images = JSON.parse(saved);
    }
}

// Add some sample images if none exist
if (images.length === 0) {
    // Sample images would go here - leaving empty for user uploads
}
