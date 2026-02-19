// ===== Configuration =====
const API_KEY = 'ad9fde5226054aff2d714799d1d84c1e'; // OpenWeather API Key (free tier)
const API_BASE = 'https://api.openweathermap.org/data/2.5';
const GEO_API = 'https://api.openweathermap.org/geo/1.0';

// ===== State Management =====
let currentWeatherData = null;
let forecastData = null;
let settings = {
    tempUnit: 'metric',
    windUnit: 'kmh',
    timeFormat: '12',
    autoRefresh: true
};

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadSettings();
    loadRecentSearches();
    setupEventListeners();
    
    // Load last searched city or get user location
    const lastCity = localStorage.getItem('lastCity');
    if (lastCity) {
        searchWeather(lastCity);
    } else {
        getCurrentLocation();
    }
    
    // Auto refresh every 10 minutes
    if (settings.autoRefresh) {
        setInterval(() => {
            if (currentWeatherData) {
                refreshCurrentWeather();
            }
        }, 600000);
    }
    
    // Update time every minute
    setInterval(updateLocalTime, 60000);
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Search
    const cityInput = document.getElementById('cityInput');
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const city = cityInput.value.trim();
            if (city) searchWeather(city);
        }
    });
    
    cityInput.addEventListener('input', handleSearchInput);
    cityInput.addEventListener('focus', showRecentSearches);
    
    // Clear search
    document.getElementById('clearSearch').addEventListener('click', () => {
        cityInput.value = '';
        document.getElementById('clearSearch').classList.remove('visible');
    });
    
    // Location button
    document.getElementById('locationBtn').addEventListener('click', getCurrentLocation);
    
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Settings
    document.getElementById('settingsBtn').addEventListener('click', openSettings);
    
    // Clear all searches
    document.getElementById('clearAllSearches').addEventListener('click', clearAllRecentSearches);
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-section')) {
            hideRecentSearches();
            hideSuggestions();
        }
    });
}

// ===== Weather API Functions =====
async function searchWeather(city) {
    try {
        showLoading();
        
        const response = await fetch(
            `${API_BASE}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${settings.tempUnit}`
        );
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        currentWeatherData = data;
        
        // Get forecast
        await getForecast(data.coord.lat, data.coord.lon);
        
        // Update UI
        displayWeather(data);
        updateBackground(data.weather[0].main, data.dt, data.sys.sunrise, data.sys.sunset);
        
        // Save to recent searches
        saveToRecentSearches(city);
        localStorage.setItem('lastCity', city);
        
        // Clear input
        document.getElementById('cityInput').value = '';
        hideRecentSearches();
        hideSuggestions();
        
        hideLoading();
        
    } catch (error) {
        hideLoading();
        showError(error.message || 'Failed to fetch weather data');
    }
}

async function getCurrentLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                
                const response = await fetch(
                    `${API_BASE}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=${settings.tempUnit}`
                );
                
                if (!response.ok) {
                    throw new Error('Failed to fetch weather data');
                }
                
                const data = await response.json();
                currentWeatherData = data;
                
                await getForecast(latitude, longitude);
                displayWeather(data);
                updateBackground(data.weather[0].main, data.dt, data.sys.sunrise, data.sys.sunset);
                
                localStorage.setItem('lastCity', data.name);
                
                hideLoading();
                showSuccess('Location detected successfully!');
                
            } catch (error) {
                hideLoading();
                showError('Failed to fetch weather for your location');
            }
        },
        (error) => {
            hideLoading();
            showError('Unable to retrieve your location');
        }
    );
}

async function getForecast(lat, lon) {
    try {
        const response = await fetch(
            `${API_BASE}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${settings.tempUnit}`
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch forecast');
        }
        
        forecastData = await response.json();
        displayHourlyForecast(forecastData);
        displayFiveDayForecast(forecastData);
        
    } catch (error) {
        console.error('Forecast error:', error);
    }
}

async function refreshCurrentWeather() {
    if (!currentWeatherData) return;
    
    const city = currentWeatherData.name;
    await searchWeather(city);
}

// ===== Display Functions =====
function displayWeather(data) {
    // Show content, hide loading
    document.querySelector('.weather-loading').classList.remove('active');
    document.getElementById('weatherContent').classList.remove('hidden');
    
    // Location
    document.querySelector('#cityName span').textContent = data.name;
    document.getElementById('country').textContent = data.sys.country;
    updateLocalTime(data.timezone);
    
    // Temperature
    document.getElementById('temperature').textContent = Math.round(data.main.temp);
    document.getElementById('feelsLike').textContent = Math.round(data.main.feels_like);
    document.getElementById('tempMin').textContent = Math.round(data.main.temp_min);
    document.getElementById('tempMax').textContent = Math.round(data.main.temp_max);
    
    // Weather condition
    const weatherIcon = getWeatherIcon(data.weather[0].main, data.weather[0].icon);
    document.getElementById('weatherIcon').className = `weather-icon ${weatherIcon}`;
    document.getElementById('weatherMain').textContent = data.weather[0].main;
    document.getElementById('weatherDescription').textContent = data.weather[0].description;
    
    // Details
    document.getElementById('humidity').textContent = data.main.humidity + '%';
    document.getElementById('windSpeed').textContent = convertWindSpeed(data.wind.speed) + ' ' + getWindUnit();
    document.getElementById('pressure').textContent = data.main.pressure + ' hPa';
    document.getElementById('visibility').textContent = (data.visibility / 1000).toFixed(1) + ' km';
    document.getElementById('cloudiness').textContent = data.clouds.all + '%';
    
    // Sunrise/Sunset
    document.getElementById('sunrise').textContent = formatTime(data.sys.sunrise, data.timezone);
    document.getElementById('sunset').textContent = formatTime(data.sys.sunset, data.timezone);
    
    // Additional info cards
    updateUVIndex(7); // Placeholder - would need UV API
    updateWindDisplay(data.wind);
    updateHumidityDisplay(data.main.humidity);
    
    // Last updated
    document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString();
}

function displayHourlyForecast(forecast) {
    const hourlyContainer = document.getElementById('hourlyForecast');
    hourlyContainer.innerHTML = '';
    
    // Show next 24 hours (8 intervals of 3 hours)
    const hourlyData = forecast.list.slice(0, 8);
    
    hourlyData.forEach(item => {
        const hour = new Date(item.dt * 1000);
        const temp = Math.round(item.main.temp);
        const icon = getWeatherIcon(item.weather[0].main, item.weather[0].icon);
        
        const hourlyItem = document.createElement('div');
        hourlyItem.className = 'hourly-item';
        hourlyItem.innerHTML = `
            <div class="hourly-time">${hour.getHours()}:00</div>
            <i class="hourly-icon ${icon}"></i>
            <div class="hourly-temp">${temp}°</div>
        `;
        
        hourlyContainer.appendChild(hourlyItem);
    });
}

function displayFiveDayForecast(forecast) {
    const forecastContainer = document.getElementById('forecastList');
    forecastContainer.innerHTML = '';
    
    // Group by day and get one forecast per day
    const dailyForecasts = {};
    
    forecast.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toDateString();
        
        if (!dailyForecasts[dateKey]) {
            dailyForecasts[dateKey] = item;
        }
    });
    
    // Get first 5 days
    const days = Object.values(dailyForecasts).slice(0, 5);
    
    days.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        const temp = Math.round(item.main.temp);
        const tempMin = Math.round(item.main.temp_min);
        const tempMax = Math.round(item.main.temp_max);
        const icon = getWeatherIcon(item.weather[0].main, item.weather[0].icon);
        const humidity = item.main.humidity;
        const wind = convertWindSpeed(item.wind.speed);
        
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-icon-wrapper">
                <i class="forecast-icon ${icon}"></i>
                <div class="forecast-desc">${item.weather[0].description}</div>
            </div>
            <div class="forecast-details">
                <span><i class="fas fa-droplet"></i> ${humidity}%</span>
                <span><i class="fas fa-wind"></i> ${wind} ${getWindUnit()}</span>
            </div>
            <div class="forecast-temp">
                <div class="temp-range">
                    <span>${tempMin}°</span>
                    <span>•</span>
                    <span>${tempMax}°</span>
                </div>
            </div>
        `;
        
        forecastContainer.appendChild(forecastItem);
    });
}

function updateUVIndex(uv) {
    document.getElementById('uvIndex').textContent = uv;
    
    let level = 'Low';
    if (uv >= 3 && uv < 6) level = 'Moderate';
    else if (uv >= 6 && uv < 8) level = 'High';
    else if (uv >= 8 && uv < 11) level = 'Very High';
    else if (uv >= 11) level = 'Extreme';
    
    document.getElementById('uvLevel').textContent = level;
    document.getElementById('uvProgress').style.width = Math.min(uv * 10, 100) + '%';
}

function updateWindDisplay(wind) {
    const speed = convertWindSpeed(wind.speed);
    document.getElementById('windSpeedLarge').textContent = speed + ' ' + getWindUnit();
    
    const degree = wind.deg || 0;
    document.getElementById('windArrow').style.transform = `rotate(${degree}deg)`;
    document.getElementById('windDirection').textContent = getWindDirection(degree);
}

function updateHumidityDisplay(humidity) {
    document.getElementById('humidityLarge').textContent = humidity + '%';
    document.getElementById('humidityProgress').style.width = humidity + '%';
}

// ===== Background Updates =====
function updateBackground(weather, currentTime, sunrise, sunset) {
    const body = document.body;
    
    // Remove all weather classes
    body.className = '';
    
    // Determine if day or night
    const isDaytime = currentTime >= sunrise && currentTime <= sunset;
    
    // Add appropriate class
    const weatherLower = weather.toLowerCase();
    
    if (weatherLower.includes('clear')) {
        body.classList.add(isDaytime ? 'clear-day' : 'clear-night');
    } else if (weatherLower.includes('cloud')) {
        body.classList.add('clouds');
    } else if (weatherLower.includes('rain') || weatherLower.includes('drizzle')) {
        body.classList.add('rain');
    } else if (weatherLower.includes('snow')) {
        body.classList.add('snow');
    } else if (weatherLower.includes('thunder')) {
        body.classList.add('thunderstorm');
    } else if (weatherLower.includes('mist') || weatherLower.includes('fog') || weatherLower.includes('haze')) {
        body.classList.add('fog');
    } else {
        body.classList.add(isDaytime ? 'clear-day' : 'clear-night');
    }
}

// ===== Search Suggestions =====
let searchTimeout;
function handleSearchInput(e) {
    const value = e.target.value.trim();
    const clearBtn = document.getElementById('clearSearch');
    
    if (value) {
        clearBtn.classList.add('visible');
    } else {
        clearBtn.classList.remove('visible');
    }
    
    // Debounce search suggestions
    clearTimeout(searchTimeout);
    
    if (value.length >= 3) {
        searchTimeout = setTimeout(() => {
            // In a real app, you'd call a city search API here
            showRecentSearches();
        }, 300);
    } else {
        hideSuggestions();
    }
}

// ===== Recent Searches =====
function saveToRecentSearches(city) {
    let recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    
    // Remove if exists and add to beginning
    recentSearches = recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
    recentSearches.unshift(city);
    
    // Keep only last 5
    recentSearches = recentSearches.slice(0, 5);
    
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    loadRecentSearches();
}

function loadRecentSearches() {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    const container = document.getElementById('recentSearchesList');
    
    if (recentSearches.length === 0) {
        document.getElementById('recentSearches').classList.remove('active');
        return;
    }
    
    container.innerHTML = recentSearches.map(city => `
        <div class="recent-search-item" onclick="searchWeather('${city}')">
            <i class="fas fa-clock"></i>
            <span>${city}</span>
        </div>
    `).join('');
}

function showRecentSearches() {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    if (recentSearches.length > 0) {
        document.getElementById('recentSearches').classList.add('active');
    }
}

function hideRecentSearches() {
    document.getElementById('recentSearches').classList.remove('active');
}

function clearAllRecentSearches() {
    localStorage.removeItem('recentSearches');
    loadRecentSearches();
    hideRecentSearches();
    showSuccess('Recent searches cleared!');
}

function hideSuggestions() {
    document.getElementById('suggestionsDropdown').classList.remove('active');
}

// ===== Theme Toggle =====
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

// ===== Settings =====
function openSettings() {
    document.getElementById('settingsModal').classList.add('active');
}

function closeSettings() {
    document.getElementById('settingsModal').classList.remove('active');
}

function saveSettings() {
    settings.tempUnit = document.getElementById('tempUnit').value;
    settings.windUnit = document.getElementById('windUnit').value;
    settings.timeFormat = document.getElementById('timeFormat').value;
    settings.autoRefresh = document.getElementById('autoRefresh').checked;
    
    localStorage.setItem('weatherSettings', JSON.stringify(settings));
    closeSettings();
    
    // Refresh weather with new settings
    if (currentWeatherData) {
        refreshCurrentWeather();
    }
    
    showSuccess('Settings saved successfully!');
}

function loadSettings() {
    const savedSettings = localStorage.getItem('weatherSettings');
    if (savedSettings) {
        settings = JSON.parse(savedSettings);
    }
    
    document.getElementById('tempUnit').value = settings.tempUnit;
    document.getElementById('windUnit').value = settings.windUnit;
    document.getElementById('timeFormat').value = settings.timeFormat;
    document.getElementById('autoRefresh').checked = settings.autoRefresh;
    
    loadTheme();
}

// ===== Utility Functions =====
function getWeatherIcon(weather, iconCode) {
    const weatherLower = weather.toLowerCase();
    const isDay = iconCode.includes('d');
    
    if (weatherLower.includes('clear')) {
        return isDay ? 'fas fa-sun' : 'fas fa-moon';
    } else if (weatherLower.includes('cloud')) {
        return 'fas fa-cloud';
    } else if (weatherLower.includes('rain')) {
        return 'fas fa-cloud-rain';
    } else if (weatherLower.includes('drizzle')) {
        return 'fas fa-cloud-drizzle';
    } else if (weatherLower.includes('thunder')) {
        return 'fas fa-cloud-bolt';
    } else if (weatherLower.includes('snow')) {
        return 'fas fa-snowflake';
    } else if (weatherLower.includes('mist') || weatherLower.includes('fog')) {
        return 'fas fa-smog';
    } else {
        return 'fas fa-cloud-sun';
    }
}

function convertWindSpeed(speed) {
    // Speed comes in m/s from API
    switch (settings.windUnit) {
        case 'kmh':
            return Math.round(speed * 3.6);
        case 'mph':
            return Math.round(speed * 2.237);
        case 'ms':
            return Math.round(speed);
        default:
            return Math.round(speed * 3.6);
    }
}

function getWindUnit() {
    switch (settings.windUnit) {
        case 'kmh': return 'km/h';
        case 'mph': return 'mph';
        case 'ms': return 'm/s';
        default: return 'km/h';
    }
}

function getWindDirection(degree) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degree / 45) % 8;
    return directions[index];
}

function formatTime(timestamp, timezone) {
    const date = new Date((timestamp + timezone) * 1000);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();
    
    if (settings.timeFormat === '12') {
        const period = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 || 12;
        return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
    } else {
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
}

function updateLocalTime(timezone) {
    if (!timezone) return;
    
    const now = new Date();
    const localTime = new Date(now.getTime() + (timezone * 1000));
    const timeString = localTime.toUTCString().slice(-12, -4);
    
    document.getElementById('localTime').textContent = timeString;
}

// ===== Loading & Messages =====
function showLoading() {
    document.getElementById('loadingScreen').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingScreen').classList.add('hidden');
}

function showError(message) {
    const toast = document.getElementById('errorToast');
    document.getElementById('errorMessage').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

function showSuccess(message) {
    const toast = document.getElementById('successToast');
    document.getElementById('successMessage').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

console.log('%c🌤️ Weather App Loaded! ', 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px; border-radius: 5px; font-size: 14px; font-weight: bold;');
