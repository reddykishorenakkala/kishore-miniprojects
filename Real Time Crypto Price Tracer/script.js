// ===== CONFIGURATION & CONSTANTS =====
const CONFIG = {
    // CoinGecko API endpoints (Free, no API key required)
    API_BASE_URL: 'https://api.coingecko.com/api/v3',
    COINS_ENDPOINT: '/coins/markets',
    CHART_ENDPOINT: '/coins/{id}/market_chart',
    
    // Update interval (30 seconds)
    UPDATE_INTERVAL: 30000,
    
    // Number of coins to fetch
    COINS_PER_PAGE: 50,
    
    // Currency
    CURRENCY: 'usd'
};

// ===== GLOBAL VARIABLES =====
let allCoins = []; // Store all fetched coins
let filteredCoins = []; // Store filtered coins for search
let updateIntervalId = null; // Store interval ID for auto-refresh
let priceChart = null; // Store Chart.js instance

// ===== DOM ELEMENTS =====
const elements = {
    searchInput: document.getElementById('searchInput'),
    refreshBtn: document.getElementById('refreshBtn'),
    cryptoTableBody: document.getElementById('cryptoTableBody'),
    lastUpdate: document.getElementById('lastUpdate'),
    btcPrice: document.getElementById('btcPrice'),
    ethPrice: document.getElementById('ethPrice'),
    totalCoins: document.getElementById('totalCoins'),
    chartCanvas: document.getElementById('priceChart'),
    chartCoinSelect: document.getElementById('chartCoinSelect'),
    chartLoading: document.getElementById('chartLoading')
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Crypto Price Tracker Initialized');
    
    // Initial data fetch
    fetchCryptoData();
    
    // Set up event listeners
    setupEventListeners();
    
    // Start auto-refresh
    startAutoRefresh();
    
    // Load initial chart
    loadPriceChart('bitcoin');
});

// ===== EVENT LISTENERS SETUP =====
function setupEventListeners() {
    // Search functionality
    elements.searchInput.addEventListener('input', handleSearch);
    
    // Refresh button
    elements.refreshBtn.addEventListener('click', () => {
        handleManualRefresh();
    });
    
    // Chart coin selection
    elements.chartCoinSelect.addEventListener('change', (e) => {
        loadPriceChart(e.target.value);
    });
}

// ===== FETCH CRYPTOCURRENCY DATA =====
async function fetchCryptoData() {
    try {
        console.log('📡 Fetching cryptocurrency data...');
        
        // Construct API URL
        const url = `${CONFIG.API_BASE_URL}${CONFIG.COINS_ENDPOINT}?vs_currency=${CONFIG.CURRENCY}&order=market_cap_desc&per_page=${CONFIG.COINS_PER_PAGE}&page=1&sparkline=false&price_change_percentage=24h`;
        
        // Fetch data from CoinGecko API
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Store data globally
        allCoins = data;
        filteredCoins = data;
        
        // Update UI
        updateTable(filteredCoins);
        updateStatCards(data);
        updateLastUpdateTime();
        
        console.log('✅ Data fetched successfully:', data.length, 'coins');
        
    } catch (error) {
        console.error('❌ Error fetching crypto data:', error);
        showError('Failed to fetch cryptocurrency data. Please try again later.');
    }
}

// ===== UPDATE CRYPTO TABLE =====
function updateTable(coins) {
    // Clear existing table rows
    elements.cryptoTableBody.innerHTML = '';
    
    // Check if there are coins to display
    if (coins.length === 0) {
        elements.cryptoTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i>
                    No cryptocurrencies found matching your search.
                </td>
            </tr>
        `;
        return;
    }
    
    // Create table rows for each coin
    coins.forEach((coin, index) => {
        const row = createTableRow(coin, index + 1);
        elements.cryptoTableBody.appendChild(row);
    });
}

// ===== CREATE TABLE ROW =====
function createTableRow(coin, rank) {
    const row = document.createElement('tr');
    
    // Determine if price change is positive or negative
    const priceChange = coin.price_change_percentage_24h || 0;
    const isPositive = priceChange >= 0;
    const changeClass = isPositive ? 'positive' : 'negative';
    const changeIcon = isPositive ? '▲' : '▼';
    
    // Format numbers
    const price = formatPrice(coin.current_price);
    const marketCap = formatLargeNumber(coin.market_cap);
    const volume = formatLargeNumber(coin.total_volume);
    const change = Math.abs(priceChange).toFixed(2);
    
    row.innerHTML = `
        <td>${rank}</td>
        <td>
            <div class="coin-info">
                <img src="${coin.image}" alt="${coin.name}" class="coin-logo">
                <div>
                    <div class="coin-name">${coin.name}</div>
                </div>
            </div>
        </td>
        <td><span class="coin-symbol">${coin.symbol.toUpperCase()}</span></td>
        <td><strong>$${price}</strong></td>
        <td>
            <span class="price-change ${changeClass}">
                ${changeIcon} ${change}%
            </span>
        </td>
        <td>$${marketCap}</td>
        <td>$${volume}</td>
    `;
    
    return row;
}

// ===== UPDATE STATISTICS CARDS =====
function updateStatCards(coins) {
    // Find Bitcoin and Ethereum
    const bitcoin = coins.find(coin => coin.id === 'bitcoin');
    const ethereum = coins.find(coin => coin.id === 'ethereum');
    
    // Update Bitcoin price
    if (bitcoin) {
        elements.btcPrice.textContent = `$${formatPrice(bitcoin.current_price)}`;
    }
    
    // Update Ethereum price
    if (ethereum) {
        elements.ethPrice.textContent = `$${formatPrice(ethereum.current_price)}`;
    }
    
    // Update total coins count
    elements.totalCoins.textContent = coins.length;
}

// ===== UPDATE LAST UPDATE TIME =====
function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    elements.lastUpdate.textContent = timeString;
}

// ===== SEARCH FUNCTIONALITY =====
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        // Show all coins if search is empty
        filteredCoins = allCoins;
    } else {
        // Filter coins by name or symbol
        filteredCoins = allCoins.filter(coin => 
            coin.name.toLowerCase().includes(searchTerm) || 
            coin.symbol.toLowerCase().includes(searchTerm)
        );
    }
    
    // Update table with filtered results
    updateTable(filteredCoins);
}

// ===== MANUAL REFRESH =====
function handleManualRefresh() {
    // Add spinning animation to refresh button
    elements.refreshBtn.classList.add('spinning');
    
    // Fetch new data
    fetchCryptoData().then(() => {
        // Remove spinning animation after data is fetched
        setTimeout(() => {
            elements.refreshBtn.classList.remove('spinning');
        }, 500);
    });
}

// ===== AUTO-REFRESH FUNCTIONALITY =====
function startAutoRefresh() {
    // Clear any existing interval
    if (updateIntervalId) {
        clearInterval(updateIntervalId);
    }
    
    // Set up new interval (every 30 seconds)
    updateIntervalId = setInterval(() => {
        console.log('🔄 Auto-refreshing data...');
        fetchCryptoData();
    }, CONFIG.UPDATE_INTERVAL);
    
    console.log('⏰ Auto-refresh started (every 30 seconds)');
}

// ===== LOAD PRICE CHART =====
async function loadPriceChart(coinId) {
    try {
        console.log(`📊 Loading chart for ${coinId}...`);
        
        // Show loading indicator
        elements.chartLoading.style.display = 'block';
        
        // Construct chart API URL (last 7 days)
        const url = `${CONFIG.API_BASE_URL}/coins/${coinId}/market_chart?vs_currency=${CONFIG.CURRENCY}&days=7&interval=daily`;
        
        // Fetch chart data
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Extract prices and dates
        const prices = data.prices.map(item => item[1]);
        const dates = data.prices.map(item => {
            const date = new Date(item[0]);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });
        
        // Update chart
        updateChart(dates, prices, coinId);
        
        // Hide loading indicator
        elements.chartLoading.style.display = 'none';
        
        console.log('✅ Chart loaded successfully');
        
    } catch (error) {
        console.error('❌ Error loading chart:', error);
        elements.chartLoading.textContent = 'Failed to load chart data';
    }
}

// ===== UPDATE CHART =====
function updateChart(labels, data, coinId) {
    const ctx = elements.chartCanvas.getContext('2d');
    
    // Destroy existing chart if it exists
    if (priceChart) {
        priceChart.destroy();
    }
    
    // Determine gradient colors based on coin
    let gradientColor1, gradientColor2;
    switch(coinId) {
        case 'bitcoin':
            gradientColor1 = 'rgba(247, 147, 26, 0.4)';
            gradientColor2 = 'rgba(247, 147, 26, 0)';
            break;
        case 'ethereum':
            gradientColor1 = 'rgba(98, 104, 134, 0.4)';
            gradientColor2 = 'rgba(98, 104, 134, 0)';
            break;
        default:
            gradientColor1 = 'rgba(99, 102, 241, 0.4)';
            gradientColor2 = 'rgba(99, 102, 241, 0)';
    }
    
    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, gradientColor1);
    gradient.addColorStop(1, gradientColor2);
    
    // Create new chart
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Price (USD)',
                data: data,
                borderColor: '#6366f1',
                backgroundColor: gradient,
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: '#94a3b8',
                        font: {
                            size: 12,
                            family: 'Segoe UI'
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#f1f5f9',
                    borderColor: '#6366f1',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return 'Price: $' + formatPrice(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(51, 65, 85, 0.3)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(51, 65, 85, 0.3)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return '$' + formatPrice(value);
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// ===== UTILITY FUNCTIONS =====

// Format price with appropriate decimal places
function formatPrice(price) {
    if (price >= 1) {
        return price.toLocaleString('en-US', { 
            minimumFractionDigits: 2, 
            maximumFractionDigits: 2 
        });
    } else if (price >= 0.01) {
        return price.toLocaleString('en-US', { 
            minimumFractionDigits: 4, 
            maximumFractionDigits: 4 
        });
    } else {
        return price.toLocaleString('en-US', { 
            minimumFractionDigits: 6, 
            maximumFractionDigits: 8 
        });
    }
}

// Format large numbers (market cap, volume)
function formatLargeNumber(num) {
    if (num >= 1e12) {
        return (num / 1e12).toFixed(2) + 'T';
    } else if (num >= 1e9) {
        return (num / 1e9).toFixed(2) + 'B';
    } else if (num >= 1e6) {
        return (num / 1e6).toFixed(2) + 'M';
    } else if (num >= 1e3) {
        return (num / 1e3).toFixed(2) + 'K';
    } else {
        return num.toFixed(2);
    }
}

// Show error message
function showError(message) {
    elements.cryptoTableBody.innerHTML = `
        <tr>
            <td colspan="7" style="text-align: center; padding: 2rem; color: var(--danger-color);">
                <i class="fas fa-exclamation-circle" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i>
                ${message}
            </td>
        </tr>
    `;
}

// ===== SAMPLE/DUMMY DATA FOR TESTING =====
// This data can be used if the API is unavailable or for testing purposes
const DUMMY_DATA = [
    {
        id: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
        current_price: 45231.50,
        market_cap: 884500000000,
        total_volume: 28450000000,
        price_change_percentage_24h: 2.45
    },
    {
        id: 'ethereum',
        symbol: 'eth',
        name: 'Ethereum',
        image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
        current_price: 2841.75,
        market_cap: 341200000000,
        total_volume: 15670000000,
        price_change_percentage_24h: -1.23
    },
    {
        id: 'cardano',
        symbol: 'ada',
        name: 'Cardano',
        image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
        current_price: 0.5642,
        market_cap: 19850000000,
        total_volume: 987000000,
        price_change_percentage_24h: 5.67
    },
    {
        id: 'ripple',
        symbol: 'xrp',
        name: 'XRP',
        image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
        current_price: 0.7854,
        market_cap: 39450000000,
        total_volume: 2340000000,
        price_change_percentage_24h: -2.89
    },
    {
        id: 'dogecoin',
        symbol: 'doge',
        name: 'Dogecoin',
        image: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
        current_price: 0.08234,
        market_cap: 11670000000,
        total_volume: 654000000,
        price_change_percentage_24h: 8.12
    }
];

// Function to use dummy data (for testing when API is unavailable)
function useDummyData() {
    console.log('⚠️ Using dummy data for testing');
    allCoins = DUMMY_DATA;
    filteredCoins = DUMMY_DATA;
    updateTable(filteredCoins);
    updateStatCards(DUMMY_DATA);
    updateLastUpdateTime();
}

// Uncomment the line below to test with dummy data instead of live API
// useDummyData();

// ===== API ENDPOINT DOCUMENTATION =====
/*
CoinGecko API Endpoints Used:

1. COINS LIST ENDPOINT:
   URL: https://api.coingecko.com/api/v3/coins/markets
   Parameters:
   - vs_currency: usd (currency to convert to)
   - order: market_cap_desc (sort by market cap)
   - per_page: 50 (number of results)
   - page: 1 (page number)
   - sparkline: false (don't include sparkline data)
   - price_change_percentage: 24h (include 24h price change)

2. CHART DATA ENDPOINT:
   URL: https://api.coingecko.com/api/v3/coins/{id}/market_chart
   Parameters:
   - vs_currency: usd
   - days: 7 (last 7 days)
   - interval: daily (data interval)

Note: CoinGecko API is free and doesn't require an API key for basic usage.
Rate limit: ~50 calls/minute for free tier.

For more information: https://www.coingecko.com/en/api/documentation
*/
