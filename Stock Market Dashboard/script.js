const useMockData = true; // Set to false to use real API (requires API Key)
const apiKey = 'YOUR_API_KEY'; // Replace with Alpha Vantage key if useMockData is false

// --- Mock Data Generator ---
const mockStocks = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 150.00, change: 1.25, mktCap: '2.4T', vol: '80M', pe: 28.5 },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 2800.50, change: -0.5, mktCap: '1.8T', vol: '1.5M', pe: 30.2 },
    { symbol: 'AMZN', name: 'Amazon.com', price: 3400.00, change: 0.8, mktCap: '1.7T', vol: '3M', pe: 60.1 },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 750.25, change: 2.3, mktCap: '800B', vol: '25M', pe: 350.0 },
    { symbol: 'MSFT', name: 'Microsoft Corp', price: 299.00, change: 0.1, mktCap: '2.2T', vol: '20M', pe: 35.0 },
    { symbol: 'NFLX', name: 'Netflix Inc.', price: 590.00, change: -1.2, mktCap: '260B', vol: '4M', pe: 50.5 },
    { symbol: 'NVDA', name: 'NVIDIA Corp', price: 220.00, change: 3.5, mktCap: '550B', vol: '15M', pe: 75.2 },
    { symbol: 'FB', name: 'Meta Platforms', price: 330.00, change: -0.2, mktCap: '900B', vol: '18M', pe: 24.5 }
];

let watchlist = JSON.parse(localStorage.getItem('watchlist')) || ['AAPL', 'TSLA', 'GOOGL'];
let currentStock = 'AAPL';
let chartInstance = null;

// --- DOM Elements ---
const stockNameEl = document.getElementById('stockName');
const stockSymbolEl = document.getElementById('stockSymbol');
const currentPriceEl = document.getElementById('currentPrice');
const priceChangeEl = document.getElementById('priceChange');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const watchlistEl = document.getElementById('watchlist');
const ctx = document.getElementById('stockChart').getContext('2d');
const topMoversEl = document.getElementById('topMovers');

// --- Initialization ---
async function init() {
    renderWatchlist();
    await loadStockData(currentStock);
    renderTopMovers();
    
    // Periodic Updates
    setInterval(() => {
        updatePrices();
    }, 5000); // Update every 5 seconds for demo
}

// --- Chart.js Setup ---
function renderChart(label, dataPoints, color) {
    if (chartInstance) {
        chartInstance.destroy();
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, color === 'green' ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    const borderColor = color === 'green' ? '#10b981' : '#ef4444';

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({length: dataPoints.length}, (_, i) => i + 1), // Dummy time labels
            datasets: [{
                label: label,
                data: dataPoints,
                borderColor: borderColor,
                backgroundColor: gradient,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { display: false },
                y: {
                    display: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#9ca3af' }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index',
            },
        }
    });
}

// --- Data Logic ---
async function loadStockData(symbol) {
    currentStock = symbol;
    let stock, history;

    if (useMockData) {
        stock = mockStocks.find(s => s.symbol === symbol) || mockStocks[0];
        // Generate dummy history
        history = generateDummyHistory(stock.price);
        
        // Simulating network delay
        await new Promise(r => setTimeout(r, 300)); 
    } else {
        // Real API Logic (Alpha Vantage Example)
        // const res = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`);
        // const data = await res.json();
        // Parse data...
        alert("Real API not enabled in demo. Switching to mock data.");
        return loadStockData(symbol);
    }

    // Update UI
    stockNameEl.textContent = stock.name;
    stockSymbolEl.textContent = stock.symbol;
    updatePriceUI(stock.price, stock.change);
    
    // Update Stats
    document.getElementById('statOpen').textContent = '$' + (stock.price * 0.98).toFixed(2);
    document.getElementById('statHigh').textContent = '$' + (stock.price * 1.02).toFixed(2);
    document.getElementById('statLow').textContent = '$' + (stock.price * 0.95).toFixed(2);
    document.getElementById('statVol').textContent = stock.vol;
    document.getElementById('statMktCap').textContent = stock.mktCap;
    document.getElementById('statPE').textContent = stock.pe;

    // Render Chart
    const isPositive = stock.change >= 0;
    renderChart(stock.symbol, history, isPositive ? 'green' : 'red');
}

function updatePriceUI(price, change) {
    currentPriceEl.textContent = `$${price.toFixed(2)}`;
    priceChangeEl.textContent = `${change >=0 ? '+' : ''}${change.toFixed(2)}%`;
    
    priceChangeEl.className = `change ${change >= 0 ? 'positive' : 'negative'}`;
    
    // Trigger Animation
    const flashClass = change >= 0 ? 'flash-up' : 'flash-down';
    currentPriceEl.parentElement.classList.remove('flash-up', 'flash-down'); // Reset
    void currentPriceEl.parentElement.offsetWidth; // Trigger reflow
    currentPriceEl.parentElement.classList.add(flashClass);
}

function generateDummyHistory(basePrice) {
    let history = [];
    let price = basePrice;
    for (let i = 0; i < 50; i++) {
        price = price * (1 + (Math.random() - 0.5) * 0.05);
        history.push(price);
    }
    return history;
}

function updatePrices() {
    // Simulate live price updates for watchlist and current stock
    mockStocks.forEach(stock => {
        const volatility = 0.005; // 0.5% fluctuation
        const change = (Math.random() - 0.5) * volatility;
        stock.price = stock.price * (1 + change);
        stock.change += change * 100; // Simplified change tracking
    });

    // Update Current View if it matches
    const current = mockStocks.find(s => s.symbol === currentStock);
    if (current) {
        updatePriceUI(current.price, current.change);
        
        // Add new point to chart
        if(chartInstance) {
            const data = chartInstance.data.datasets[0].data;
            data.shift(); // Remove oldest
            data.push(current.price); // Add newest
            chartInstance.update('none'); // Update without full animation for performance
        }
    }

    renderWatchlist(); // Update watchlist numbers
}

// --- Watchlist & Search ---
function renderWatchlist() {
    watchlistEl.innerHTML = '';
    watchlist.forEach(symbol => {
        const stock = mockStocks.find(s => s.symbol === symbol);
        if (!stock) return;

        const li = document.createElement('li');
        li.className = `watchlist-item ${symbol === currentStock ? 'active' : ''}`;
        li.onclick = () => loadStockData(symbol);
        
        li.innerHTML = `
            <div class="wl-info">
                <span class="wl-symbol">${stock.symbol}</span>
                <span class="wl-name">${stock.name}</span>
            </div>
            <div class="wl-price-box">
                <div class="wl-price">$${stock.price.toFixed(2)}</div>
                <div class="wl-change ${stock.change >= 0 ? 'positive' : 'negative'}" style="color: ${stock.change >= 0 ? 'var(--success-color)' : 'var(--danger-color)'}">
                    ${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)}%
                </div>
            </div>
        `;
        watchlistEl.appendChild(li);
    });
}

function renderTopMovers() {
    const movers = [...mockStocks].sort((a,b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 3);
    topMoversEl.innerHTML = movers.map(stock => `
        <div class="mover-item">
            <div class="mover-info">
                <span class="mover-symbol">${stock.symbol}</span>
                <span style="color: ${stock.change >= 0 ? 'var(--success-color)' : 'var(--danger-color)'}">
                    ${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)}%
                </span>
            </div>
            <span>$${stock.price.toFixed(2)}</span>
        </div>
    `).join('');
}

// Search Logic
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toUpperCase();
    if (!query) {
        searchResults.classList.add('hidden');
        return;
    }

    const matches = mockStocks.filter(s => s.symbol.includes(query) || s.name.toUpperCase().includes(query));
    
    searchResults.innerHTML = '';
    if (matches.length > 0) {
        searchResults.classList.remove('hidden');
        matches.forEach(stock => {
            const div = document.createElement('div');
            div.className = 'search-result-item';
            div.innerHTML = `<span>${stock.symbol}</span> <span style="color: #9ca3af">${stock.name}</span>`;
            div.onclick = () => {
                loadStockData(stock.symbol);
                searchInput.value = '';
                searchResults.classList.add('hidden');
                addToWatchlist(stock.symbol);
            };
            searchResults.appendChild(div);
        });
    } else {
        searchResults.classList.add('hidden');
    }
});

function addToWatchlist(symbol) {
    if (!watchlist.includes(symbol)) {
        watchlist.push(symbol);
        localStorage.setItem('watchlist', JSON.stringify(watchlist));
        renderWatchlist();
    }
}

// Start
init();
