// App State
let posts = [];
let currentPostId = null;
let currentSection = 'home';
let currentPage = 1;
const postsPerPage = 9;

// Categories with icons
const categories = {
    technology: { name: 'Technology', icon: '💻' },
    lifestyle: { name: 'Lifestyle', icon: '🌟' },
    travel: { name: 'Travel', icon: '✈️' },
    food: { name: 'Food', icon: '🍔' },
    health: { name: 'Health', icon: '💪' },
    business: { name: 'Business', icon: '💼' },
    entertainment: { name: 'Entertainment', icon: '🎬' },
    education: { name: 'Education', icon: '📚' }
};

// DOM Elements
const searchToggle = document.getElementById('searchToggle');
const searchBar = document.getElementById('searchBar');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

const newPostBtn = document.getElementById('newPostBtn');
const themeToggle = document.getElementById('themeToggle');

const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

const viewBtns = document.querySelectorAll('.view-btn');
const sortFilter = document.getElementById('sortFilter');
const categoryFilterPosts = document.getElementById('categoryFilterPosts');

const featuredPost = document.getElementById('featuredPost');
const latestPosts = document.getElementById('latestPosts');
const categoriesOverview = document.getElementById('categoriesOverview');
const allPosts = document.getElementById('allPosts');
const allCategories = document.getElementById('allCategories');
const postArticle = document.getElementById('postArticle');
const backToPostsBtn = document.getElementById('backToPostsBtn');

const postModal = document.getElementById('postModal');
const commentsModal = document.getElementById('commentsModal');
const shareModal = document.getElementById('shareModal');
const deleteModal = document.getElementById('deleteModal');

const newsletterEmail = document.getElementById('newsletterEmail');
const subscribeBtn = document.getElementById('subscribeBtn');

// Initialize
loadFromLocalStorage();
setupEventListeners();
loadTheme();
renderHome();
updateStats();
populateCategoryFilters();

// Event Listeners
function setupEventListeners() {
    // Search
    searchToggle.addEventListener('click', () => searchBar.classList.toggle('active'));
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            switchSection(section);
        });
    });
    
    // New Post
    newPostBtn.addEventListener('click', openNewPostModal);
    
    // Theme
    themeToggle.addEventListener('click', toggleTheme);
    
    // View toggle
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;
            latestPosts.classList.toggle('list-view', view === 'list');
            allPosts.classList.toggle('list-view', view === 'list');
        });
    });
    
    // Filters
    sortFilter.addEventListener('change', renderAllPosts);
    categoryFilterPosts.addEventListener('change', renderAllPosts);
    
    // Post Form
    document.getElementById('postForm').addEventListener('submit', savePost);
    document.getElementById('cancelPostBtn').addEventListener('click', () => closeModal(postModal));
    document.getElementById('saveDraftBtn').addEventListener('click', saveDraft);
    document.getElementById('closePostModal').addEventListener('click', () => closeModal(postModal));
    
    // Editor toolbar
    document.querySelectorAll('.toolbar-btn').forEach(btn => {
        const command = btn.dataset.command;
        if (command) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (command === 'formatBlock') {
                    document.execCommand(command, false, btn.dataset.value);
                } else {
                    document.execCommand(command, false, null);
                }
            });
        }
    });
    
    document.getElementById('insertLinkBtn').addEventListener('click', (e) => {
        e.preventDefault();
        const url = prompt('Enter URL:');
        if (url) {
            document.execCommand('createLink', false, url);
        }
    });
    
    document.getElementById('insertImageBtn').addEventListener('click', (e) => {
        e.preventDefault();
        const url = prompt('Enter image URL:');
        if (url) {
            document.execCommand('insertImage', false, url);
        }
    });
    
    // Image preview
    document.getElementById('postImage').addEventListener('input', (e) => {
        const url = e.target.value;
        const preview = document.getElementById('imagePreview');
        if (url) {
            preview.innerHTML = `<img src="${url}" class="preview-img" alt="Preview">`;
        } else {
            preview.innerHTML = '';
        }
    });
    
    // Comments
    document.getElementById('addCommentBtn').addEventListener('click', addComment);
    document.getElementById('closeCommentsModal').addEventListener('click', () => closeModal(commentsModal));
    document.getElementById('commentsBackdrop').addEventListener('click', () => closeModal(commentsModal));
    
    // Share
    document.getElementById('copyShareLink').addEventListener('click', copyShareLink);
    document.getElementById('shareFacebook').addEventListener('click', shareOnFacebook);
    document.getElementById('shareTwitter').addEventListener('click', shareOnTwitter);
    document.getElementById('shareLinkedin').addEventListener('click', shareOnLinkedin);
    document.getElementById('shareWhatsapp').addEventListener('click', shareOnWhatsapp);
    document.getElementById('shareEmail').addEventListener('click', shareViaEmail);
    document.getElementById('closeShareModal').addEventListener('click', () => closeModal(shareModal));
    document.getElementById('shareBackdrop').addEventListener('click', () => closeModal(shareModal));
    
    // Delete
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
    document.getElementById('cancelDeleteBtn').addEventListener('click', () => closeModal(deleteModal));
    document.getElementById('deleteBackdrop').addEventListener('click', () => closeModal(deleteModal));
    
    // Newsletter
    subscribeBtn.addEventListener('click', subscribe);
    
    // Back button
    backToPostsBtn.addEventListener('click', () => switchSection('posts'));
    
    // Modal backdrops
    document.getElementById('postModalBackdrop').addEventListener('click', () => closeModal(postModal));
}

// Section Navigation
function switchSection(section) {
    currentSection = section;
    
    navLinks.forEach(link => link.classList.remove('active'));
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    sections.forEach(s => s.classList.remove('active'));
    document.getElementById(`${section}Section`).classList.add('active');
    
    if (section === 'home') {
        renderHome();
    } else if (section === 'posts') {
        renderAllPosts();
    } else if (section === 'categories') {
        renderAllCategories();
    }
}

// Render Functions
function renderHome() {
    renderFeaturedPost();
    renderLatestPosts();
    renderCategoriesOverview();
}

function renderFeaturedPost() {
    const featured = posts.find(p => p.featured && p.status === 'published') || posts.filter(p => p.status === 'published')[0];
    
    if (!featured) {
        featuredPost.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No featured post yet</p>';
        return;
    }
    
    const category = categories[featured.category];
    
    featuredPost.innerHTML = `
        <div class="featured-image-container">
            <img src="${featured.image || 'https://via.placeholder.com/1200x600?text=Featured+Post'}" alt="${featured.title}" class="featured-image">
        </div>
        <div class="featured-overlay">
            <span class="featured-category">${category.icon} ${category.name}</span>
            <h3 class="featured-title">${featured.title}</h3>
            <p class="featured-excerpt">${featured.excerpt || featured.content.substring(0, 150) + '...'}</p>
            <div class="featured-meta">
                <span>👤 ${featured.author}</span>
                <span>📅 ${formatDate(featured.date)}</span>
                <span>👁️ ${featured.views || 0} views</span>
            </div>
        </div>
    `;
    
    featuredPost.addEventListener('click', () => viewPost(featured.id));
}

function renderLatestPosts() {
    const published = posts.filter(p => p.status === 'published').slice(0, 6);
    
    if (published.length === 0) {
        latestPosts.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No posts yet. Create your first post!</p>';
        return;
    }
    
    latestPosts.innerHTML = '';
    published.forEach(post => {
        const card = createPostCard(post);
        latestPosts.appendChild(card);
    });
}

function renderCategoriesOverview() {
    categoriesOverview.innerHTML = '';
    
    Object.keys(categories).forEach(key => {
        const category = categories[key];
        const count = posts.filter(p => p.category === key && p.status === 'published').length;
        
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <span class="category-icon">${category.icon}</span>
            <div class="category-name">${category.name}</div>
            <div class="category-count">${count} ${count === 1 ? 'post' : 'posts'}</div>
        `;
        
        card.addEventListener('click', () => {
            switchSection('posts');
            categoryFilterPosts.value = key;
            renderAllPosts();
        });
        
        categoriesOverview.appendChild(card);
    });
}

function renderAllPosts() {
    let filtered = posts.filter(p => p.status === 'published');
    
    // Filter by category
    const categoryFilter = categoryFilterPosts.value;
    if (categoryFilter) {
        filtered = filtered.filter(p => p.category === categoryFilter);
    }
    
    // Sort
    const sort = sortFilter.value;
    filtered.sort((a, b) => {
        switch(sort) {
            case 'oldest':
                return new Date(a.date) - new Date(b.date);
            case 'popular':
                return (b.views || 0) - (a.views || 0);
            case 'title':
                return a.title.localeCompare(b.title);
            default: // newest
                return new Date(b.date) - new Date(a.date);
        }
    });
    
    // Pagination
    const start = (currentPage - 1) * postsPerPage;
    const end = start + postsPerPage;
    const paginated = filtered.slice(start, end);
    
    if (paginated.length === 0) {
        allPosts.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No posts found</p>';
        return;
    }
    
    allPosts.innerHTML = '';
    paginated.forEach(post => {
        const card = createPostCard(post);
        allPosts.appendChild(card);
    });
    
    // Pagination controls
    renderPagination(filtered.length);
}

function renderAllCategories() {
    allCategories.innerHTML = '';
    
    Object.keys(categories).forEach(key => {
        const category = categories[key];
        const categoryPosts = posts.filter(p => p.category === key && p.status === 'published');
        const count = categoryPosts.length;
        
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <span class="category-icon">${category.icon}</span>
            <div class="category-name">${category.name}</div>
            <div class="category-count">${count} ${count === 1 ? 'post' : 'posts'}</div>
            ${categoryPosts.length > 0 ? '<p style="margin-top: 15px; font-size: 14px; color: var(--text-secondary);">Latest: ' + categoryPosts[0].title.substring(0, 50) + '...</p>' : ''}
        `;
        
        card.addEventListener('click', () => {
            switchSection('posts');
            categoryFilterPosts.value = key;
            renderAllPosts();
        });
        
        allCategories.appendChild(card);
    });
}

function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    const category = categories[post.category];
    const isLiked = post.likes && post.likes > 0;
    const isBookmarked = post.bookmarked;
    
    card.innerHTML = `
        <div class="post-image-container">
            <img src="${post.image || 'https://via.placeholder.com/800x600?text=' + encodeURIComponent(post.title)}" alt="${post.title}" class="post-image">
            <span class="post-category-badge">${category.icon} ${category.name}</span>
            <div class="post-actions">
                <button class="action-btn ${isLiked ? 'active' : ''}" onclick="toggleLike('${post.id}', event)" title="Like">
                    ❤️
                </button>
                <button class="action-btn ${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('${post.id}', event)" title="Bookmark">
                    🔖
                </button>
                <button class="action-btn" onclick="openEditModal('${post.id}', event)" title="Edit">
                    ✏️
                </button>
                <button class="action-btn" onclick="deletePostPrompt('${post.id}', event)" title="Delete">
                    🗑️
                </button>
            </div>
        </div>
        <div class="post-content">
            <h3 class="post-title">${post.title}</h3>
            <p class="post-excerpt">${post.excerpt || post.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...'}</p>
            ${post.tags && post.tags.length > 0 ? `
            <div class="post-tags">
                ${post.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
            </div>` : ''}
            <div class="post-footer">
                <div class="post-author">
                    <div class="author-avatar">${post.author.charAt(0).toUpperCase()}</div>
                    <span>${post.author}</span>
                </div>
                <div class="post-meta">
                    <span class="meta-item">
                        <span>❤️</span> ${post.likes || 0}
                    </span>
                    <span class="meta-item">
                        <span>💬</span> ${post.comments ? post.comments.length : 0}
                    </span>
                    <span class="meta-item">
                        <span>👁️</span> ${post.views || 0}
                    </span>
                </div>
            </div>
        </div>
    `;
    
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.action-btn')) {
            viewPost(post.id);
        }
    });
    
    return card;
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / postsPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    if (currentPage > 1) {
        html += `<button class="page-btn" onclick="goToPage(${currentPage - 1})">←</button>`;
    }
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += '<span style="padding: 0 8px;">...</span>';
        }
    }
    
    if (currentPage < totalPages) {
        html += `<button class="page-btn" onclick="goToPage(${currentPage + 1})">→</button>`;
    }
    
    pagination.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderAllPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Post Actions
function viewPost(id) {
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    // Increment views
    post.views = (post.views || 0) + 1;
    saveToLocalStorage();
    
    const category = categories[post.category];
    
    postArticle.innerHTML = `
        <div class="article-header">
            <span class="article-category">${category.icon} ${category.name}</span>
            <h1 class="article-title">${post.title}</h1>
            <div class="article-meta">
                <span>👤 ${post.author}</span>
                <span>📅 ${formatDate(post.date)}</span>
                <span>👁️ ${post.views} views</span>
                <span>❤️ ${post.likes || 0} likes</span>
                <span>💬 ${post.comments ? post.comments.length : 0} comments</span>
            </div>
            <div class="article-actions">
                <button class="btn-primary" onclick="toggleLike('${post.id}')">
                    <span>${post.likes > 0 ? '❤️' : '🤍'}</span> Like
                </button>
                <button class="btn-secondary" onclick="openCommentsModal('${post.id}')">
                    <span>💬</span> Comments
                </button>
                <button class="btn-secondary" onclick="toggleBookmark('${post.id}')">
                    <span>${post.bookmarked ? '🔖' : '📑'}</span> Bookmark
                </button>
                <button class="btn-secondary" onclick="openShareModal('${post.id}')">
                    <span>📤</span> Share
                </button>
            </div>
        </div>
        ${post.image ? `<img src="${post.image}" alt="${post.title}" class="article-featured-image">` : ''}
        <div class="article-content">
            ${post.content}
        </div>
        ${post.tags && post.tags.length > 0 ? `
        <div class="article-tags">
            ${post.tags.map(tag => `<span class="article-tag">#${tag}</span>`).join('')}
        </div>` : ''}
    `;
    
    currentPostId = id;
    sections.forEach(s => s.classList.remove('active'));
    document.getElementById('postViewSection').classList.add('active');
}

function toggleLike(id, event) {
    if (event) event.stopPropagation();
    
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    post.likes = (post.likes || 0) + 1;
    saveToLocalStorage();
    
    if (currentPostId === id) {
        viewPost(id);
    } else {
        renderHome();
        if (currentSection === 'posts') renderAllPosts();
    }
}

function toggleBookmark(id, event) {
    if (event) event.stopPropagation();
    
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    post.bookmarked = !post.bookmarked;
    saveToLocalStorage();
    
    if (currentSection === 'posts') renderAllPosts();
    else renderHome();
}

// Post CRUD
function openNewPostModal() {
    document.getElementById('modalTitle').textContent = 'Create New Post';
    document.getElementById('postForm').reset();
    document.getElementById('postContent').innerHTML = '';
    document.getElementById('imagePreview').innerHTML = '';
    currentPostId = null;
    openModal(postModal);
}

function openEditModal(id, event) {
    if (event) event.stopPropagation();
    
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Post';
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postExcerpt').value = post.excerpt || '';
    document.getElementById('postContent').innerHTML = post.content;
    document.getElementById('postCategory').value = post.category;
    document.getElementById('postTags').value = post.tags ? post.tags.join(', ') : '';
    document.getElementById('postImage').value = post.image || '';
    
    if (post.image) {
        document.getElementById('imagePreview').innerHTML = `<img src="${post.image}" class="preview-img" alt="Preview">`;
    }
    
    currentPostId = id;
    openModal(postModal);
}

function savePost(e) {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const excerpt = document.getElementById('postExcerpt').value;
    const content = document.getElementById('postContent').innerHTML;
    const category = document.getElementById('postCategory').value;
    const tags = document.getElementById('postTags').value.split(',').map(t => t.trim()).filter(t => t);
    const image = document.getElementById('postImage').value;
    
    if (!title || !content || !category) {
        alert('Please fill in all required fields');
        return;
    }
    
    if (currentPostId) {
        // Update existing post
        const post = posts.find(p => p.id === currentPostId);
        post.title = title;
        post.excerpt = excerpt;
        post.content = content;
        post.category = category;
        post.tags = tags;
        post.image = image;
        post.modified = new Date().toISOString();
    } else {
        // Create new post
        const newPost = {
            id: Date.now().toString(),
            title,
            excerpt,
            content,
            category,
            tags,
            image,
            author: 'Admin',
            date: new Date().toISOString(),
            modified: new Date().toISOString(),
            status: 'published',
            views: 0,
            likes: 0,
            bookmarked: false,
            comments: []
        };
        
        posts.unshift(newPost);
    }
    
    saveToLocalStorage();
    closeModal(postModal);
    renderHome();
    if (currentSection === 'posts') renderAllPosts();
    updateStats();
}

function saveDraft() {
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').innerHTML;
    
    if (!title || !content) {
        alert('Please add a title and content');
        return;
    }
    
    const newPost = {
        id: Date.now().toString(),
        title,
        excerpt: document.getElementById('postExcerpt').value,
        content,
        category: document.getElementById('postCategory').value || 'technology',
        tags: document.getElementById('postTags').value.split(',').map(t => t.trim()).filter(t => t),
        image: document.getElementById('postImage').value,
        author: 'Admin',
        date: new Date().toISOString(),
        modified: new Date().toISOString(),
        status: 'draft',
        views: 0,
        likes: 0
    };
    
    posts.unshift(newPost);
    saveToLocalStorage();
    closeModal(postModal);
    alert('Post saved as draft!');
}

function deletePostPrompt(id, event) {
    if (event) event.stopPropagation();
    
    currentPostId = id;
    openModal(deleteModal);
}

function confirmDelete() {
    posts = posts.filter(p => p.id !== currentPostId);
    saveToLocalStorage();
    closeModal(deleteModal);
    renderHome();
    if (currentSection === 'posts') renderAllPosts();
    updateStats();
}

// Comments
function openCommentsModal(id) {
    currentPostId = id;
    renderComments();
    openModal(commentsModal);
}

function renderComments() {
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    const commentsList = document.getElementById('commentsList');
    
    if (!post.comments || post.comments.length === 0) {
        commentsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No comments yet. Be the first to comment!</p>';
        return;
    }
    
    commentsList.innerHTML = post.comments.map(comment => `
        <div class="comment-item">
            <div class="comment-header">
                <span class="comment-author">${comment.name}</span>
                <span class="comment-date">${formatDate(comment.date)}</span>
            </div>
            <div class="comment-text">${comment.text}</div>
        </div>
    `).join('');
}

function addComment() {
    const name = document.getElementById('commenterName').value.trim();
    const text = document.getElementById('commentText').value.trim();
    
    if (!name || !text) {
        alert('Please enter your name and comment');
        return;
    }
    
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    if (!post.comments) post.comments = [];
    
    post.comments.push({
        name,
        text,
        date: new Date().toISOString()
    });
    
    saveToLocalStorage();
    
    document.getElementById('commenterName').value = '';
    document.getElementById('commentText').value = '';
    
    renderComments();
    
    if (document.getElementById('postViewSection').classList.contains('active')) {
        viewPost(currentPostId);
    }
}

// Share
function openShareModal(id) {
    currentPostId = id;
    const post = posts.find(p => p.id === id);
    const link = `${window.location.origin}${window.location.pathname}?post=${id}`;
    document.getElementById('shareLink').value = link;
    openModal(shareModal);
}

function copyShareLink() {
    const link = document.getElementById('shareLink');
    link.select();
    navigator.clipboard.writeText(link.value);
    alert('Link copied to clipboard!');
}

function shareOnFacebook() {
    const post = posts.find(p => p.id === currentPostId);
    const url = `${window.location.origin}?post=${currentPostId}`;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
}

function shareOnTwitter() {
    const post = posts.find(p => p.id === currentPostId);
    const text = `Check out: ${post.title}`;
    const url = `${window.location.origin}?post=${currentPostId}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
}

function shareOnLinkedin() {
    const url = `${window.location.origin}?post=${currentPostId}`;
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
}

function shareOnWhatsapp() {
    const post = posts.find(p => p.id === currentPostId);
    const text = `Check out: ${post.title} ${window.location.origin}?post=${currentPostId}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function shareViaEmail() {
    const post = posts.find(p => p.id === currentPostId);
    const subject = `Check out: ${post.title}`;
    const body = `I thought you might enjoy this post:\n\n${post.title}\n\n${window.location.origin}?post=${currentPostId}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Search
function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();
    
    if (!query) {
        switchSection('posts');
        categoryFilterPosts.value = '';
        renderAllPosts();
        return;
    }
    
    const filtered = posts.filter(post => 
        post.status === 'published' && (
            post.title.toLowerCase().includes(query) ||
            post.content.toLowerCase().includes(query) ||
            post.excerpt?.toLowerCase().includes(query) ||
            post.tags?.some(tag => tag.toLowerCase().includes(query)) ||
            categories[post.category].name.toLowerCase().includes(query)
        )
    );
    
    allPosts.innerHTML = '';
    
    if (filtered.length === 0) {
        allPosts.innerHTML = `<p style="text-align: center; color: var(--text-secondary);">No results found for "${query}"</p>`;
    } else {
        filtered.forEach(post => {
            const card = createPostCard(post);
            allPosts.appendChild(card);
        });
    }
    
    switchSection('posts');
}

// Newsletter
function subscribe() {
    const email = newsletterEmail.value.trim();
    
    if (!email || !email.includes('@')) {
        alert('Please enter a valid email address');
        return;
    }
    
    alert('Thank you for subscribing! 🎉');
    newsletterEmail.value = '';
}

// Utilities
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        if (hours === 0) {
            const minutes = Math.floor(diff / (1000 * 60));
            return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`;
        }
        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else if (days === 1) {
        return 'Yesterday';
    } else if (days < 7) {
        return `${days} days ago`;
    } else {
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }
}

function updateStats() {
    const published = posts.filter(p => p.status === 'published');
    const totalViews = published.reduce((sum, post) => sum + (post.views || 0), 0);
    
    document.getElementById('totalPosts').textContent = published.length;
    document.getElementById('totalCategories').textContent = Object.keys(categories).length;
    document.getElementById('totalViews').textContent = totalViews;
}

function populateCategoryFilters() {
    Object.keys(categories).forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = `${categories[key].icon} ${categories[key].name}`;
        categoryFilterPosts.appendChild(option);
    });
}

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

function saveToLocalStorage() {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('blogPosts');
    if (saved) {
        posts = JSON.parse(saved);
    } else {
        // Sample posts
        posts = [
            {
                id: '1',
                title: 'Getting Started with Web Development',
                excerpt: 'Learn the fundamentals of web development and start building amazing websites.',
                content: '<h2>Introduction to Web Development</h2><p>Web development is an exciting field that combines creativity with technical skills. In this comprehensive guide, we\'ll explore the essential technologies and concepts you need to know.</p><h3>HTML - The Structure</h3><p>HTML (HyperText Markup Language) forms the backbone of every website. It defines the structure and content of web pages.</p><h3>CSS - The Style</h3><p>CSS (Cascading Style Sheets) brings your HTML to life with colors, layouts, and animations.</p><h3>JavaScript - The Interactivity</h3><p>JavaScript adds dynamic behavior to your websites, making them interactive and responsive.</p>',
                category: 'technology',
                tags: ['web', 'coding', 'tutorial'],
                image: 'https://via.placeholder.com/800x600?text=Web+Development',
                author: 'Admin',
                date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                modified: new Date().toISOString(),
                status: 'published',
                featured: true,
                views: 156,
                likes: 24,
                bookmarked: false,
                comments: []
            },
            {
                id: '2',
                title: 'Healthy Living Tips for 2024',
                excerpt: 'Discover practical tips to maintain a healthy lifestyle in the modern world.',
                content: '<p>Living a healthy life doesn\'t have to be complicated. Here are some practical tips to help you stay fit and healthy in 2024.</p>',
                category: 'health',
                tags: ['wellness', 'fitness', 'lifestyle'],
                image: 'https://via.placeholder.com/800x600?text=Healthy+Living',
                author: 'Admin',
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                modified: new Date().toISOString(),
                status: 'published',
                views: 89,
                likes: 12,
                bookmarked: false,
                comments: []
            }
        ];
    }
}

// URL Parameters
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('post');
    
    if (postId) {
        const post = posts.find(p => p.id === postId);
        if (post) {
            viewPost(postId);
        }
    }
});
