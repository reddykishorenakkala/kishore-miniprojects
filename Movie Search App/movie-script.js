// TMDB API Configuration
const API_KEY = 'd949cd8fd8d41ed79ad51354f47686ed'; // Users need to add their own API key from https://www.themoviedb.org/settings/api
const API_BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

// App State
let currentMovies = [];
let currentPage = 1;
let totalPages = 1;
let currentQuery = '';
let currentSection = 'search';
let watchlist = [];
let favorites = [];
let currentMovie = null;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const typeFilter = document.getElementById('typeFilter');
const genreFilter = document.getElementById('genreFilter');
const yearFilter = document.getElementById('yearFilter');
const sortFilter = document.getElementById('sortFilter');
const languageFilter = document.getElementById('languageFilter');

const loading = document.getElementById('loading');
const resultsContainer = document.getElementById('resultsContainer');
const moviesGrid = document.getElementById('moviesGrid');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const resultsTitle = document.getElementById('resultsTitle');

const quickTags = document.querySelectorAll('.quick-tag');
const navBtns = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');
const viewBtns = document.querySelectorAll('.view-btn');

const trendingGrid = document.getElementById('trendingGrid');
const watchlistGrid = document.getElementById('watchlistGrid');
const favoritesGrid = document.getElementById('favoritesGrid');
const watchlistEmpty = document.getElementById('watchlistEmpty');
const favoritesEmpty = document.getElementById('favoritesEmpty');

const trendingTabs = document.querySelectorAll('.trending-tab');

const movieModal = document.getElementById('movieModal');
const videoModal = document.getElementById('videoModal');
const shareModal = document.getElementById('shareModal');

const themeToggle = document.getElementById('themeToggle');

// Initialize
loadFromLocalStorage();
setupEventListeners();
loadTheme();
checkAPIKey();

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    quickTags.forEach(tag => {
        tag.addEventListener('click', () => {
            searchInput.value = tag.dataset.query;
            handleSearch();
        });
    });
    
    [typeFilter, genreFilter, yearFilter, sortFilter, languageFilter].forEach(filter => {
        filter.addEventListener('change', handleSearch);
    });
    
    loadMoreBtn.addEventListener('click', loadMoreMovies);
    
    // Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            switchSection(section);
        });
    });
    
    // View toggle
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;
            moviesGrid.classList.toggle('list-view', view === 'list');
        });
    });
    
    // Trending tabs
    trendingTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            trendingTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            loadTrending(tab.dataset.type);
        });
    });
    
    // Theme
    themeToggle.addEventListener('click', toggleTheme);
    
    // Modal close
    document.getElementById('closeModal').addEventListener('click', () => closeModal(movieModal));
    document.getElementById('closeVideoModal').addEventListener('click', () => closeModal(videoModal));
    document.getElementById('closeShareModal').addEventListener('click', () => closeModal(shareModal));
    
    document.getElementById('modalBackdrop').addEventListener('click', () => closeModal(movieModal));
    document.getElementById('videoBackdrop').addEventListener('click', () => closeModal(videoModal));
    document.getElementById('shareBackdrop').addEventListener('click', () => closeModal(shareModal));
    
    // Movie actions
    document.getElementById('playTrailer').addEventListener('click', playTrailer);
    document.getElementById('addToWatchlist').addEventListener('click', toggleWatchlist);
    document.getElementById('addToFavorites').addEventListener('click', toggleFavorite);
    document.getElementById('shareMovie').addEventListener('click', () => openModal(shareModal));
    
    // Share actions
    document.getElementById('copyLinkBtn').addEventListener('click', copyShareLink);
    document.getElementById('shareFacebook').addEventListener('click', shareOnFacebook);
    document.getElementById('shareTwitter').addEventListener('click', shareOnTwitter);
    document.getElementById('shareWhatsapp').addEventListener('click', shareOnWhatsApp);
    document.getElementById('shareEmail').addEventListener('click', shareViaEmail);
}

// API Key Check
function checkAPIKey() {
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
        alert('Please add your TMDB API key to movie-script.js. Get your free API key from https://www.themoviedb.org/settings/api');
    }
}

// Search Functions
async function handleSearch() {
    const query = searchInput.value.trim();
    currentQuery = query;
    currentPage = 1;
    
    showLoading();
    resultsContainer.classList.remove('active');
    
    try {
        if (query) {
            const data = await searchMovies(query, 1);
            currentMovies = data.results;
            totalPages = data.total_pages;
            resultsTitle.textContent = `Search Results for "${query}"`;
        } else {
            const data = await discoverMovies(1);
            currentMovies = data.results;
            totalPages = data.total_pages;
            resultsTitle.textContent = 'Popular Movies';
        }
        
        displayMovies(currentMovies, moviesGrid);
        hideLoading();
        resultsContainer.classList.add('active');
        loadMoreBtn.classList.toggle('active', currentPage < totalPages);
    } catch (error) {
        hideLoading();
        console.error('Search error:', error);
    }
}

async function loadMoreMovies() {
    if (currentPage >= totalPages) return;
    
    currentPage++;
    loadMoreBtn.textContent = 'Loading...';
    
    try {
        let data;
        if (currentQuery) {
            data = await searchMovies(currentQuery, currentPage);
        } else {
            data = await discoverMovies(currentPage);
        }
        
        currentMovies = [...currentMovies, ...data.results];
        displayMovies(data.results, moviesGrid, true);
        loadMoreBtn.textContent = 'Load More';
        loadMoreBtn.classList.toggle('active', currentPage < totalPages);
    } catch (error) {
        console.error('Load more error:', error);
        loadMoreBtn.textContent = 'Load More';
    }
}

// API Calls
async function searchMovies(query, page = 1) {
    const language = languageFilter.value || 'en-US';
    const year = yearFilter.value;
    
    let url = `${API_BASE}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=${page}&language=${language}`;
    
    if (year) url += `&year=${year}`;
    
    const response = await fetch(url);
    return response.json();
}

async function discoverMovies(page = 1) {
    const type = typeFilter.value || 'movie';
    const genre = genreFilter.value;
    const year = yearFilter.value;
    const sort = sortFilter.value;
    const language = languageFilter.value;
    
    let url = `${API_BASE}/discover/${type}?api_key=${API_KEY}&page=${page}&sort_by=${sort}`;
    
    if (genre) url += `&with_genres=${genre}`;
    if (year) url += `&year=${year}`;
    if (language) url += `&with_original_language=${language}`;
    
    const response = await fetch(url);
    return response.json();
}

async function getTrending(timeWindow = 'day') {
    const url = `${API_BASE}/trending/all/${timeWindow}?api_key=${API_KEY}`;
    const response = await fetch(url);
    return response.json();
}

async function getMovieDetails(id, type = 'movie') {
    const url = `${API_BASE}/${type}/${id}?api_key=${API_KEY}&append_to_response=credits,videos,similar,reviews`;
    const response = await fetch(url);
    return response.json();
}

// Display Functions
function displayMovies(movies, container, append = false) {
    if (!append) {
        container.innerHTML = '';
    }
    
    movies.forEach(movie => {
        const card = createMovieCard(movie);
        container.appendChild(card);
    });
}

function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterPath = movie.poster_path 
        ? `${IMAGE_BASE}/w500${movie.poster_path}` 
        : 'https://via.placeholder.com/500x750?text=No+Poster';
    
    const title = movie.title || movie.name;
    const year = (movie.release_date || movie.first_air_date || '').split('-')[0];
    const rating = movie.vote_average?.toFixed(1) || 'N/A';
    const type = movie.media_type || (movie.title ? 'movie' : 'tv');
    
    let ratingClass = 'low';
    if (movie.vote_average >= 7) ratingClass = 'high';
    else if (movie.vote_average >= 5) ratingClass = 'medium';
    
    const isInWatchlist = watchlist.some(item => item.id === movie.id);
    const isInFavorites = favorites.some(item => item.id === movie.id);
    
    card.innerHTML = `
        <div class="movie-poster-container">
            <img src="${posterPath}" alt="${title}" class="movie-poster" loading="lazy">
            <div class="movie-rating ${ratingClass}">⭐ ${rating}</div>
            <div class="movie-actions">
                <button class="action-icon-btn ${isInWatchlist ? 'active' : ''}" onclick="quickAddToWatchlist(${movie.id}, '${type}', event)">
                    📌
                </button>
                <button class="action-icon-btn ${isInFavorites ? 'active' : ''}" onclick="quickAddToFavorites(${movie.id}, '${type}', event)">
                    ❤️
                </button>
            </div>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${title}</h3>
            <div class="movie-meta">
                <span>${year || 'N/A'}</span>
                <span>${type === 'movie' ? '🎬 Movie' : '📺 TV'}</span>
            </div>
            <p class="movie-overview">${movie.overview || 'No description available'}</p>
        </div>
    `;
    
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.action-icon-btn')) {
            openMovieDetails(movie.id, type);
        }
    });
    
    return card;
}

// Movie Details
async function openMovieDetails(id, type = 'movie') {
    showLoading();
    
    try {
        const movie = await getMovieDetails(id, type);
        currentMovie = { ...movie, media_type: type };
        displayMovieDetails(movie, type);
        openModal(movieModal);
        hideLoading();
    } catch (error) {
        hideLoading();
        console.error('Error loading movie details:', error);
    }
}

function displayMovieDetails(movie, type) {
    const title = movie.title || movie.name;
    const backdropPath = movie.backdrop_path 
        ? `${IMAGE_BASE}/original${movie.backdrop_path}` 
        : 'https://via.placeholder.com/1920x1080?text=No+Backdrop';
    const posterPath = movie.poster_path 
        ? `${IMAGE_BASE}/w500${movie.poster_path}` 
        : 'https://via.placeholder.com/500x750?text=No+Poster';
    
    document.querySelector('.modal-backdrop-img').src = backdropPath;
    document.getElementById('modalPoster').src = posterPath;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalRating').textContent = `⭐ ${movie.vote_average?.toFixed(1) || 'N/A'}`;
    document.getElementById('modalYear').textContent = (movie.release_date || movie.first_air_date || '').split('-')[0];
    document.getElementById('modalRuntime').textContent = movie.runtime ? `${movie.runtime} min` : '';
    document.getElementById('modalLanguage').textContent = movie.original_language?.toUpperCase();
    document.getElementById('modalOverview').textContent = movie.overview || 'No description available';
    
    // Genres
    const genresHtml = movie.genres?.map(g => `<span class="genre-tag">${g.name}</span>`).join('') || '';
    document.getElementById('modalGenres').innerHTML = genresHtml;
    
    // Update buttons
    const isInWatchlist = watchlist.some(item => item.id === movie.id);
    const isInFavorites = favorites.some(item => item.id === movie.id);
    
    document.getElementById('watchlistIcon').textContent = isInWatchlist ? '✓' : '+';
    document.getElementById('favoriteIcon').textContent = isInFavorites ? '❤️' : '🤍';
    
    // Cast
    displayCast(movie.credits?.cast || []);
    
    // Videos
    displayVideos(movie.videos?.results || []);
    
    // Similar
    displaySimilar(movie.similar?.results || []);
    
    // Reviews
    displayReviews(movie.reviews?.results || []);
    
    // Additional Info
    document.getElementById('modalStatus').textContent = movie.status || 'N/A';
    document.getElementById('modalBudget').textContent = movie.budget ? `$${(movie.budget / 1000000).toFixed(1)}M` : 'N/A';
    document.getElementById('modalRevenue').textContent = movie.revenue ? `$${(movie.revenue / 1000000).toFixed(1)}M` : 'N/A';
    document.getElementById('modalOriginalLang').textContent = movie.original_language?.toUpperCase() || 'N/A';
}

function displayCast(cast) {
    const castGrid = document.getElementById('castGrid');
    castGrid.innerHTML = cast.slice(0, 12).map(person => {
        const profilePath = person.profile_path 
            ? `${IMAGE_BASE}/w185${person.profile_path}` 
            : 'https://via.placeholder.com/185x278?text=No+Image';
        
        return `
            <div class="cast-card">
                <img src="${profilePath}" alt="${person.name}" class="cast-image" loading="lazy">
                <div class="cast-name">${person.name}</div>
                <div class="cast-character">${person.character}</div>
            </div>
        `;
    }).join('');
}

function displayVideos(videos) {
    const videosSection = document.getElementById('videosSection');
    const videosGrid = document.getElementById('videosGrid');
    
    const trailers = videos.filter(v => v.site === 'YouTube');
    
    if (trailers.length === 0) {
        videosSection.style.display = 'none';
        return;
    }
    
    videosSection.style.display = 'block';
    videosGrid.innerHTML = trailers.slice(0, 6).map(video => `
        <div class="video-card" onclick="playVideo('${video.key}')">
            <img src="https://img.youtube.com/vi/${video.key}/hqdefault.jpg" alt="${video.name}" class="video-thumbnail">
            <div style="padding: 12px;">
                <div style="font-weight: 600; font-size: 14px;">${video.name}</div>
                <div style="color: var(--text-secondary); font-size: 12px;">${video.type}</div>
            </div>
        </div>
    `).join('');
}

function displaySimilar(similar) {
    const similarGrid = document.getElementById('similarGrid');
    similarGrid.innerHTML = similar.slice(0, 6).map(movie => {
        const posterPath = movie.poster_path 
            ? `${IMAGE_BASE}/w185${movie.poster_path}` 
            : 'https://via.placeholder.com/185x278?text=No+Poster';
        
        return `
            <div class="movie-card" onclick="openMovieDetails(${movie.id}, '${movie.media_type || 'movie'}')">
                <div class="movie-poster-container">
                    <img src="${posterPath}" alt="${movie.title || movie.name}" class="movie-poster" loading="lazy">
                </div>
            </div>
        `;
    }).join('');
}

function displayReviews(reviews) {
    const reviewsContainer = document.getElementById('reviewsContainer');
    
    if (reviews.length === 0) {
        reviewsContainer.innerHTML = '<p style="color: var(--text-secondary);">No reviews yet</p>';
        return;
    }
    
    reviewsContainer.innerHTML = reviews.slice(0, 3).map(review => `
        <div class="review-card">
            <div class="review-header">
                <span class="review-author">${review.author}</span>
                <span class="review-rating">${review.author_details.rating ? `⭐ ${review.author_details.rating}/10` : ''}</span>
            </div>
            <p class="review-content">${review.content.substring(0, 300)}${review.content.length > 300 ? '...' : ''}</p>
        </div>
    `).join('');
}

// Video Player
function playTrailer() {
    if (!currentMovie || !currentMovie.videos) return;
    
    const trailer = currentMovie.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
    if (trailer) {
        playVideo(trailer.key);
    }
}

function playVideo(videoKey) {
    const videoPlayer = document.getElementById('videoPlayer');
    videoPlayer.src = `https://www.youtube.com/embed/${videoKey}?autoplay=1`;
    openModal(videoModal);
}

// Watchlist & Favorites
function toggleWatchlist() {
    if (!currentMovie) return;
    
    const index = watchlist.findIndex(item => item.id === currentMovie.id);
    
    if (index > -1) {
        watchlist.splice(index, 1);
        document.getElementById('watchlistIcon').textContent = '+';
    } else {
        watchlist.push({
            id: currentMovie.id,
            type: currentMovie.media_type,
            title: currentMovie.title || currentMovie.name,
            poster: currentMovie.poster_path,
            rating: currentMovie.vote_average,
            year: (currentMovie.release_date || currentMovie.first_air_date || '').split('-')[0]
        });
        document.getElementById('watchlistIcon').textContent = '✓';
    }
    
    saveToLocalStorage();
    if (currentSection === 'watchlist') {
        displayWatchlist();
    }
}

function toggleFavorite() {
    if (!currentMovie) return;
    
    const index = favorites.findIndex(item => item.id === currentMovie.id);
    
    if (index > -1) {
        favorites.splice(index, 1);
        document.getElementById('favoriteIcon').textContent = '🤍';
    } else {
        favorites.push({
            id: currentMovie.id,
            type: currentMovie.media_type,
            title: currentMovie.title || currentMovie.name,
            poster: currentMovie.poster_path,
            rating: currentMovie.vote_average,
            year: (currentMovie.release_date || currentMovie.first_air_date || '').split('-')[0]
        });
        document.getElementById('favoriteIcon').textContent = '❤️';
    }
    
    saveToLocalStorage();
    if (currentSection === 'favorites') {
        displayFavorites();
    }
}

function quickAddToWatchlist(id, type, event) {
    event.stopPropagation();
    
    const index = watchlist.findIndex(item => item.id === id);
    const btn = event.target.closest('.action-icon-btn');
    
    if (index > -1) {
        watchlist.splice(index, 1);
        btn.classList.remove('active');
    } else {
        watchlist.push({ id, type });
        btn.classList.add('active');
    }
    
    saveToLocalStorage();
}

function quickAddToFavorites(id, type, event) {
    event.stopPropagation();
    
    const index = favorites.findIndex(item => item.id === id);
    const btn = event.target.closest('.action-icon-btn');
    
    if (index > -1) {
        favorites.splice(index, 1);
        btn.classList.remove('active');
    } else {
        favorites.push({ id, type });
        btn.classList.add('active');
    }
    
    saveToLocalStorage();
}

// Section Navigation
function switchSection(section) {
    currentSection = section;
    
    navBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    sections.forEach(s => s.classList.remove('active'));
    document.getElementById(`${section}Section`).classList.add('active');
    
    if (section === 'trending') {
        loadTrending('day');
    } else if (section === 'watchlist') {
        displayWatchlist();
    } else if (section === 'favorites') {
        displayFavorites();
    }
}

async function loadTrending(timeWindow) {
    showLoading();
    
    try {
        const data = await getTrending(timeWindow);
        displayMovies(data.results, trendingGrid);
        hideLoading();
    } catch (error) {
        hideLoading();
        console.error('Error loading trending:', error);
    }
}

function displayWatchlist() {
    if (watchlist.length === 0) {
        watchlistGrid.innerHTML = '';
        watchlistEmpty.classList.add('active');
        return;
    }
    
    watchlistEmpty.classList.remove('active');
    watchlistGrid.innerHTML = '';
    
    watchlist.forEach(item => {
        const card = createSavedMovieCard(item);
        watchlistGrid.appendChild(card);
    });
}

function displayFavorites() {
    if (favorites.length === 0) {
        favoritesGrid.innerHTML = '';
        favoritesEmpty.classList.add('active');
        return;
    }
    
    favoritesEmpty.classList.remove('active');
    favoritesGrid.innerHTML = '';
    
    favorites.forEach(item => {
        const card = createSavedMovieCard(item);
        favoritesGrid.appendChild(card);
    });
}

function createSavedMovieCard(item) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterPath = item.poster 
        ? `${IMAGE_BASE}/w500${item.poster}` 
        : 'https://via.placeholder.com/500x750?text=No+Poster';
    
    card.innerHTML = `
        <div class="movie-poster-container">
            <img src="${posterPath}" alt="${item.title}" class="movie-poster" loading="lazy">
            ${item.rating ? `<div class="movie-rating">⭐ ${item.rating.toFixed(1)}</div>` : ''}
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${item.title}</h3>
            <div class="movie-meta">
                <span>${item.year || 'N/A'}</span>
                <span>${item.type === 'movie' ? '🎬 Movie' : '📺 TV'}</span>
            </div>
        </div>
    `;
    
    card.addEventListener('click', () => {
        openMovieDetails(item.id, item.type);
    });
    
    return card;
}

// Share Functions
function copyShareLink() {
    const link = `${window.location.origin}?movie=${currentMovie.id}&type=${currentMovie.media_type}`;
    document.getElementById('shareLink').value = link;
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
}

function shareOnFacebook() {
    const url = `${window.location.origin}?movie=${currentMovie.id}`;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
}

function shareOnTwitter() {
    const text = `Check out ${currentMovie.title || currentMovie.name}!`;
    const url = `${window.location.origin}?movie=${currentMovie.id}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
}

function shareOnWhatsApp() {
    const text = `Check out ${currentMovie.title || currentMovie.name}! ${window.location.origin}?movie=${currentMovie.id}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function shareViaEmail() {
    const subject = `Check out ${currentMovie.title || currentMovie.name}`;
    const body = `I thought you might enjoy this movie:\n\n${currentMovie.title || currentMovie.name}\n\n${window.location.origin}?movie=${currentMovie.id}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Theme
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    themeToggle.querySelector('span').textContent = isLight ? '☀️' : '🌙';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'light') {
        document.body.classList.add('light-theme');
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

function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    if (modal === videoModal) {
        document.getElementById('videoPlayer').src = '';
    }
}

function saveToLocalStorage() {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function loadFromLocalStorage() {
    const savedWatchlist = localStorage.getItem('watchlist');
    const savedFavorites = localStorage.getItem('favorites');
    
    if (savedWatchlist) watchlist = JSON.parse(savedWatchlist);
    if (savedFavorites) favorites = JSON.parse(savedFavorites);
}

// URL Parameters
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('movie');
    const type = urlParams.get('type') || 'movie';
    
    if (movieId) {
        openMovieDetails(parseInt(movieId), type);
    } else {
        // Load popular movies on initial load
        handleSearch();
    }
});
