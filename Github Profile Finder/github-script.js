// App State
let currentUser = null;
let currentRepos = [];
let currentFollowers = [];
let currentFollowing = [];
let searchHistory = [];
let bookmarkedUsers = [];

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchSuggestions = document.getElementById('searchSuggestions');
const quickBtns = document.querySelectorAll('.quick-btn');

const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const profileSection = document.getElementById('profileSection');

const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const userLogin = document.getElementById('userLogin');
const userBio = document.getElementById('userBio');
const userBadge = document.getElementById('userBadge');

const statRepos = document.getElementById('statRepos');
const statFollowers = document.getElementById('statFollowers');
const statFollowing = document.getElementById('statFollowing');
const statGists = document.getElementById('statGists');

const viewProfileBtn = document.getElementById('viewProfileBtn');
const bookmarkBtn = document.getElementById('bookmarkBtn');
const bookmarkIcon = document.getElementById('bookmarkIcon');
const shareBtn = document.getElementById('shareBtn');

const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

const repositoriesList = document.getElementById('repositoriesList');
const repoSearchInput = document.getElementById('repoSearchInput');
const repoSort = document.getElementById('repoSort');

const followersList = document.getElementById('followersList');
const followerTypeBtns = document.querySelectorAll('.follower-type-btn');

const themeToggle = document.getElementById('themeToggle');
const historyBtn = document.getElementById('historyBtn');
const bookmarksBtn = document.getElementById('bookmarksBtn');
const compareBtn = document.getElementById('compareBtn');

// Modals
const historyModal = document.getElementById('historyModal');
const bookmarksModal = document.getElementById('bookmarksModal');
const compareModal = document.getElementById('compareModal');
const shareModal = document.getElementById('shareModal');

// Initialize
loadFromLocalStorage();
setupEventListeners();
loadTheme();

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    searchInput.addEventListener('input', handleSearchInput);
    
    quickBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            searchInput.value = btn.dataset.user;
            handleSearch();
        });
    });
    
    // Tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            switchTab(tabName);
        });
    });
    
    // Profile actions
    viewProfileBtn.addEventListener('click', () => {
        if (currentUser) {
            window.open(currentUser.html_url, '_blank');
        }
    });
    
    bookmarkBtn.addEventListener('click', toggleBookmark);
    shareBtn.addEventListener('click', () => showModal(shareModal));
    
    // Repository controls
    repoSearchInput.addEventListener('input', filterRepositories);
    repoSort.addEventListener('change', sortRepositories);
    
    // Followers
    followerTypeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            followerTypeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadFollowers(btn.dataset.type);
        });
    });
    
    // Header actions
    themeToggle.addEventListener('click', toggleTheme);
    historyBtn.addEventListener('click', () => {
        showHistory();
        showModal(historyModal);
    });
    bookmarksBtn.addEventListener('click', () => {
        showBookmarks();
        showModal(bookmarksModal);
    });
    compareBtn.addEventListener('click', () => showModal(compareModal));
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            hideModal(btn.closest('.modal'));
        });
    });
    
    // History
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);
    
    // Compare
    document.getElementById('compareBtn2').addEventListener('click', compareUsers);
    
    // Share
    document.getElementById('copyLinkBtn').addEventListener('click', copyShareLink);
    document.getElementById('shareTwitter').addEventListener('click', shareOnTwitter);
    document.getElementById('shareLinkedin').addEventListener('click', shareOnLinkedin);
    document.getElementById('shareEmail').addEventListener('click', shareViaEmail);
}

// Search Functions
async function handleSearch() {
    const username = searchInput.value.trim();
    if (!username) return;
    
    showLoading();
    hideError();
    profileSection.classList.remove('active');
    
    try {
        const user = await fetchUser(username);
        currentUser = user;
        
        addToHistory(username);
        displayProfile(user);
        
        // Load additional data
        await Promise.all([
            loadRepositories(username),
            loadFollowers('followers'),
            loadLanguages(username)
        ]);
        
        hideLoading();
        profileSection.classList.add('active');
    } catch (error) {
        hideLoading();
        showError();
    }
}

function handleSearchInput() {
    const query = searchInput.value.trim();
    if (query.length < 2) {
        searchSuggestions.classList.remove('active');
        return;
    }
    
    // Show suggestions from history
    const suggestions = searchHistory.filter(h => 
        h.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5);
    
    if (suggestions.length > 0) {
        displaySuggestions(suggestions);
    } else {
        searchSuggestions.classList.remove('active');
    }
}

function displaySuggestions(suggestions) {
    searchSuggestions.innerHTML = suggestions.map(username => `
        <div class="suggestion-item" onclick="selectSuggestion('${username}')">
            <span>👤 ${username}</span>
        </div>
    `).join('');
    searchSuggestions.classList.add('active');
}

function selectSuggestion(username) {
    searchInput.value = username;
    searchSuggestions.classList.remove('active');
    handleSearch();
}

// API Functions
async function fetchUser(username) {
    const response = await fetch(`https://api.github.com/users/${username}`);
    if (!response.ok) throw new Error('User not found');
    return response.json();
}

async function fetchRepos(username) {
    const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
    return response.json();
}

async function fetchFollowers(username, type = 'followers') {
    const response = await fetch(`https://api.github.com/users/${username}/${type}?per_page=50`);
    return response.json();
}

// Display Functions
function displayProfile(user) {
    userAvatar.src = user.avatar_url;
    userName.textContent = user.name || user.login;
    userLogin.textContent = `@${user.login}`;
    userBio.textContent = user.bio || 'No bio available';
    
    // Badge
    if (user.site_admin) {
        userBadge.textContent = '⭐ GitHub Staff';
    } else if (user.public_repos > 100) {
        userBadge.textContent = '🔥 Active Developer';
    } else {
        userBadge.textContent = '👤 Developer';
    }
    
    // Meta info
    updateMetaItem('userLocation', user.location);
    updateMetaItem('userCompany', user.company);
    updateMetaLink('userBlog', user.blog);
    updateMetaLink('userTwitter', user.twitter_username, `https://twitter.com/${user.twitter_username}`);
    updateMetaItem('userEmail', user.email);
    document.getElementById('userJoined').textContent = `Joined ${formatDate(user.created_at)}`;
    
    // Stats
    statRepos.textContent = formatNumber(user.public_repos);
    statFollowers.textContent = formatNumber(user.followers);
    statFollowing.textContent = formatNumber(user.following);
    statGists.textContent = formatNumber(user.public_gists);
    
    document.getElementById('followersCount').textContent = user.followers;
    document.getElementById('followingCount').textContent = user.following;
    
    // Update bookmark button
    updateBookmarkButton(user.login);
}

function updateMetaItem(id, value) {
    const element = document.getElementById(id);
    if (value) {
        element.style.display = 'flex';
        element.querySelector('.meta-text').textContent = value;
    } else {
        element.style.display = 'none';
    }
}

function updateMetaLink(id, value, url = null) {
    const element = document.getElementById(id);
    if (value) {
        element.style.display = 'flex';
        const link = element.querySelector('.meta-link');
        link.textContent = value;
        link.href = url || `https://${value}`;
    } else {
        element.style.display = 'none';
    }
}

// Repositories
async function loadRepositories(username) {
    try {
        const repos = await fetchRepos(username);
        currentRepos = repos;
        displayRepositories(repos);
    } catch (error) {
        console.error('Error loading repositories:', error);
    }
}

function displayRepositories(repos) {
    if (repos.length === 0) {
        repositoriesList.innerHTML = '<p>No public repositories</p>';
        return;
    }
    
    repositoriesList.innerHTML = repos.map(repo => `
        <div class="repo-card">
            <div class="repo-header">
                <a href="${repo.html_url}" target="_blank" class="repo-name">
                    📦 ${repo.name}
                </a>
                <span class="repo-visibility">${repo.private ? '🔒 Private' : '🌐 Public'}</span>
            </div>
            <p class="repo-description">${repo.description || 'No description available'}</p>
            <div class="repo-meta">
                ${repo.language ? `
                <span class="repo-meta-item">
                    <span class="language-dot" style="background: ${getLanguageColor(repo.language)}"></span>
                    ${repo.language}
                </span>` : ''}
                <span class="repo-meta-item">⭐ ${formatNumber(repo.stargazers_count)}</span>
                <span class="repo-meta-item">🔱 ${formatNumber(repo.forks_count)}</span>
                <span class="repo-meta-item">📅 Updated ${formatDate(repo.updated_at)}</span>
            </div>
        </div>
    `).join('');
}

function filterRepositories() {
    const query = repoSearchInput.value.toLowerCase();
    const filtered = currentRepos.filter(repo => 
        repo.name.toLowerCase().includes(query) ||
        (repo.description && repo.description.toLowerCase().includes(query))
    );
    displayRepositories(filtered);
}

function sortRepositories() {
    const sortType = repoSort.value;
    let sorted = [...currentRepos];
    
    switch(sortType) {
        case 'stars':
            sorted.sort((a, b) => b.stargazers_count - a.stargazers_count);
            break;
        case 'forks':
            sorted.sort((a, b) => b.forks_count - a.forks_count);
            break;
        case 'name':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        default: // updated
            sorted.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    }
    
    displayRepositories(sorted);
}

// Languages
async function loadLanguages(username) {
    const languageStats = {};
    
    currentRepos.forEach(repo => {
        if (repo.language) {
            languageStats[repo.language] = (languageStats[repo.language] || 0) + 1;
        }
    });
    
    displayLanguages(languageStats);
}

function displayLanguages(stats) {
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    const sorted = Object.entries(stats).sort((a, b) => b[1] - a[1]);
    
    // List
    const languagesList = document.getElementById('languagesList');
    languagesList.innerHTML = sorted.map(([lang, count]) => {
        const percent = ((count / total) * 100).toFixed(1);
        return `
            <div class="language-item">
                <div class="language-info">
                    <span class="language-dot" style="background: ${getLanguageColor(lang)}"></span>
                    <span>${lang}</span>
                </div>
                <span class="language-percent">${percent}%</span>
            </div>
        `;
    }).join('');
}

// Followers
async function loadFollowers(type) {
    try {
        const users = await fetchFollowers(currentUser.login, type);
        if (type === 'followers') {
            currentFollowers = users;
        } else {
            currentFollowing = users;
        }
        displayFollowers(users);
    } catch (error) {
        console.error('Error loading followers:', error);
    }
}

function displayFollowers(users) {
    if (users.length === 0) {
        followersList.innerHTML = '<p>No users found</p>';
        return;
    }
    
    followersList.innerHTML = users.map(user => `
        <div class="follower-card" onclick="searchUser('${user.login}')">
            <img src="${user.avatar_url}" alt="${user.login}" class="follower-avatar">
            <div class="follower-name">${user.login}</div>
            <div class="follower-login">@${user.login}</div>
        </div>
    `).join('');
}

function searchUser(username) {
    searchInput.value = username;
    handleSearch();
}

// Activity (Mock data - GitHub API doesn't provide activity feed publicly)
function displayActivity() {
    const activityList = document.getElementById('recentActivity');
    const activities = [
        { icon: '⭐', title: 'Starred a repository', time: '2 hours ago' },
        { icon: '🔱', title: 'Forked a repository', time: '5 hours ago' },
        { icon: '💬', title: 'Commented on an issue', time: '1 day ago' },
        { icon: '🎉', title: 'Created a new repository', time: '2 days ago' },
        { icon: '🔀', title: 'Merged a pull request', time: '3 days ago' }
    ];
    
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <span class="activity-icon">${activity.icon}</span>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        </div>
    `).join('');
    
    // Contribution grid (simplified)
    const contributionGrid = document.getElementById('contributionGrid');
    let gridHTML = '';
    for (let i = 0; i < 365; i++) {
        const intensity = Math.floor(Math.random() * 5);
        const color = getContributionColor(intensity);
        gridHTML += `<div class="contribution-day" style="background: ${color}" title="${intensity} contributions"></div>`;
    }
    contributionGrid.innerHTML = gridHTML;
}

// Tabs
function switchTab(tabName) {
    tabBtns.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    if (tabName === 'activity') {
        displayActivity();
    }
}

// Bookmarks
function toggleBookmark() {
    if (!currentUser) return;
    
    const username = currentUser.login;
    const index = bookmarkedUsers.findIndex(u => u.login === username);
    
    if (index > -1) {
        bookmarkedUsers.splice(index, 1);
    } else {
        bookmarkedUsers.push({
            login: username,
            avatar: currentUser.avatar_url,
            name: currentUser.name
        });
    }
    
    saveToLocalStorage();
    updateBookmarkButton(username);
}

function updateBookmarkButton(username) {
    const isBookmarked = bookmarkedUsers.some(u => u.login === username);
    bookmarkIcon.textContent = isBookmarked ? '★' : '☆';
}

function showBookmarks() {
    const bookmarksList = document.getElementById('bookmarksList');
    
    if (bookmarkedUsers.length === 0) {
        bookmarksList.innerHTML = '<p>No bookmarked users yet</p>';
        return;
    }
    
    bookmarksList.innerHTML = bookmarkedUsers.map(user => `
        <div class="bookmark-item" onclick="searchUser('${user.login}')">
            <div style="display: flex; align-items: center; gap: 12px;">
                <img src="${user.avatar}" alt="${user.login}" width="40" height="40" style="border-radius: 50%;">
                <div>
                    <div style="font-weight: 600;">${user.name || user.login}</div>
                    <div style="color: var(--text-secondary); font-size: 14px;">@${user.login}</div>
                </div>
            </div>
            <button onclick="removeBookmark('${user.login}', event)" style="background: var(--danger); color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Remove</button>
        </div>
    `).join('');
}

function removeBookmark(username, event) {
    event.stopPropagation();
    bookmarkedUsers = bookmarkedUsers.filter(u => u.login !== username);
    saveToLocalStorage();
    showBookmarks();
}

// History
function addToHistory(username) {
    if (!searchHistory.includes(username)) {
        searchHistory.unshift(username);
        if (searchHistory.length > 20) {
            searchHistory.pop();
        }
        saveToLocalStorage();
    }
}

function showHistory() {
    const historyList = document.getElementById('historyList');
    
    if (searchHistory.length === 0) {
        historyList.innerHTML = '<p>No search history yet</p>';
        return;
    }
    
    historyList.innerHTML = searchHistory.map(username => `
        <div class="history-item" onclick="searchUser('${username}')">
            <span>👤 ${username}</span>
            <span style="color: var(--text-secondary); font-size: 12px;">Recent</span>
        </div>
    `).join('');
}

function clearHistory() {
    searchHistory = [];
    saveToLocalStorage();
    showHistory();
}

// Compare Users
async function compareUsers() {
    const user1 = document.getElementById('compareUser1').value.trim();
    const user2 = document.getElementById('compareUser2').value.trim();
    
    if (!user1 || !user2) {
        alert('Please enter both usernames');
        return;
    }
    
    try {
        const [userData1, userData2] = await Promise.all([
            fetchUser(user1),
            fetchUser(user2)
        ]);
        
        displayComparison(userData1, userData2);
    } catch (error) {
        alert('Error fetching users. Please check the usernames.');
    }
}

function displayComparison(user1, user2) {
    const compareResults = document.getElementById('compareResults');
    
    compareResults.innerHTML = `
        <div class="user-card" style="padding: 20px;">
            <img src="${user1.avatar_url}" width="80" height="80" style="border-radius: 50%; margin-bottom: 12px;">
            <h3>${user1.name || user1.login}</h3>
            <p style="color: var(--text-secondary);">@${user1.login}</p>
            <div style="margin-top: 20px;">
                <div style="margin-bottom: 10px;"><strong>Repos:</strong> ${user1.public_repos}</div>
                <div style="margin-bottom: 10px;"><strong>Followers:</strong> ${user1.followers}</div>
                <div style="margin-bottom: 10px;"><strong>Following:</strong> ${user1.following}</div>
                <div><strong>Gists:</strong> ${user1.public_gists}</div>
            </div>
        </div>
        <div class="user-card" style="padding: 20px;">
            <img src="${user2.avatar_url}" width="80" height="80" style="border-radius: 50%; margin-bottom: 12px;">
            <h3>${user2.name || user2.login}</h3>
            <p style="color: var(--text-secondary);">@${user2.login}</p>
            <div style="margin-top: 20px;">
                <div style="margin-bottom: 10px;"><strong>Repos:</strong> ${user2.public_repos}</div>
                <div style="margin-bottom: 10px;"><strong>Followers:</strong> ${user2.followers}</div>
                <div style="margin-bottom: 10px;"><strong>Following:</strong> ${user2.following}</div>
                <div><strong>Gists:</strong> ${user2.public_gists}</div>
            </div>
        </div>
    `;
}

// Share
function copyShareLink() {
    const link = `${window.location.origin}?user=${currentUser.login}`;
    document.getElementById('shareLink').value = link;
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
}

function shareOnTwitter() {
    const text = `Check out ${currentUser.name || currentUser.login}'s GitHub profile!`;
    const url = currentUser.html_url;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
}

function shareOnLinkedin() {
    const url = currentUser.html_url;
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
}

function shareViaEmail() {
    const subject = `Check out ${currentUser.name || currentUser.login}'s GitHub profile`;
    const body = `I found this interesting GitHub profile: ${currentUser.html_url}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
function showLoading() {
    loading.classList.add('active');
}

function hideLoading() {
    loading.classList.remove('active');
}

function showError() {
    errorMessage.classList.add('active');
}

function hideError() {
    errorMessage.classList.remove('active');
}

function showModal(modal) {
    modal.classList.add('active');
}

function hideModal(modal) {
    modal.classList.remove('active');
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getLanguageColor(language) {
    const colors = {
        JavaScript: '#f1e05a',
        Python: '#3572A5',
        Java: '#b07219',
        TypeScript: '#2b7489',
        'C++': '#f34b7d',
        C: '#555555',
        'C#': '#178600',
        PHP: '#4F5D95',
        Ruby: '#701516',
        Go: '#00ADD8',
        Swift: '#ffac45',
        Kotlin: '#F18E33',
        Rust: '#dea584',
        HTML: '#e34c26',
        CSS: '#563d7c',
        Shell: '#89e051',
        Vue: '#41b883',
        React: '#61dafb'
    };
    return colors[language] || '#8b949e';
}

function getContributionColor(level) {
    const colors = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];
    return colors[level] || colors[0];
}

function saveToLocalStorage() {
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    localStorage.setItem('bookmarkedUsers', JSON.stringify(bookmarkedUsers));
}

function loadFromLocalStorage() {
    const history = localStorage.getItem('searchHistory');
    const bookmarks = localStorage.getItem('bookmarkedUsers');
    
    if (history) searchHistory = JSON.parse(history);
    if (bookmarks) bookmarkedUsers = JSON.parse(bookmarks);
}

// Check URL parameters for direct user load
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const user = urlParams.get('user');
    if (user) {
        searchInput.value = user;
        handleSearch();
    }
});
