# 🚀 Real-Time Crypto Price Tracker

A modern, responsive web application that displays live cryptocurrency prices using the CoinGecko API. Built with vanilla HTML, CSS, and JavaScript.

## ✨ Features

- 📊 **Real-time Price Updates**: Automatically refreshes every 30 seconds
- 🔍 **Smart Search**: Search for cryptocurrencies by name or symbol
- 📈 **Interactive Charts**: View 7-day price history with Chart.js
- 💎 **Top Stats Cards**: Quick view of Bitcoin, Ethereum, and total coins tracked
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- 🎨 **Modern UI**: Dark theme with smooth animations and transitions
- 🔄 **Manual Refresh**: Force update with the refresh button
- 📋 **Comprehensive Data**: Price, 24h change, market cap, and volume

## 📁 Project Structure

```
crypto-price-tracker/
│
├── index.html          # Main HTML structure
├── style.css           # Styling and responsive design
├── script.js           # JavaScript logic and API integration
└── README.md           # Documentation
```

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for API access)
- No server or build tools required!

### Installation

1. **Download the files**
   - Download all three files: `index.html`, `style.css`, and `script.js`
   - Place them in the same folder

2. **Open the application**
   - Simply double-click `index.html` to open it in your browser
   - Or right-click → "Open with" → Choose your browser

That's it! The app will start fetching live cryptocurrency data immediately.

## 🔌 API Integration

### CoinGecko API

This project uses the **CoinGecko API** - a free, public API that doesn't require authentication.

#### Endpoints Used:

1. **Market Data Endpoint**
   ```
   GET https://api.coingecko.com/api/v3/coins/markets
   ```
   **Parameters:**
   - `vs_currency=usd` - Convert prices to USD
   - `order=market_cap_desc` - Sort by market cap
   - `per_page=50` - Fetch 50 coins
   - `page=1` - First page
   - `sparkline=false` - Exclude sparkline data
   - `price_change_percentage=24h` - Include 24h change

   **Example Request:**
   ```javascript
   const url = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false&price_change_percentage=24h';
   
   fetch(url)
     .then(response => response.json())
     .then(data => console.log(data));
   ```

2. **Chart Data Endpoint**
   ```
   GET https://api.coingecko.com/api/v3/coins/{id}/market_chart
   ```
   **Parameters:**
   - `vs_currency=usd` - Convert prices to USD
   - `days=7` - Last 7 days of data
   - `interval=daily` - Daily data points

   **Example Request:**
   ```javascript
   const url = 'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=7&interval=daily';
   
   fetch(url)
     .then(response => response.json())
     .then(data => console.log(data));
   ```

#### API Rate Limits:
- Free tier: ~50 calls per minute
- No API key required for basic usage
- Rate limits reset every minute

### Response Format

**Market Data Response:**
```json
[
  {
    "id": "bitcoin",
    "symbol": "btc",
    "name": "Bitcoin",
    "image": "https://...",
    "current_price": 45231.50,
    "market_cap": 884500000000,
    "total_volume": 28450000000,
    "price_change_percentage_24h": 2.45
  }
]
```

**Chart Data Response:**
```json
{
  "prices": [
    [1706745600000, 42500.50],
    [1706832000000, 43200.75]
  ]
}
```

## 🎯 Key Features Explained

### 1. Auto-Refresh (30 seconds)
The app automatically fetches new data every 30 seconds using `setInterval()`:

```javascript
setInterval(() => {
    fetchCryptoData();
}, 30000); // 30000ms = 30 seconds
```

### 2. Search Functionality
Filter cryptocurrencies by name or symbol in real-time:

```javascript
const searchTerm = searchInput.value.toLowerCase();
filteredCoins = allCoins.filter(coin => 
    coin.name.toLowerCase().includes(searchTerm) || 
    coin.symbol.toLowerCase().includes(searchTerm)
);
```

### 3. Price Formatting
Smart formatting based on price magnitude:

```javascript
function formatPrice(price) {
    if (price >= 1) {
        return price.toFixed(2); // $1234.56
    } else if (price >= 0.01) {
        return price.toFixed(4); // $0.1234
    } else {
        return price.toFixed(8); // $0.00001234
    }
}
```

### 4. Interactive Charts
Uses Chart.js to display 7-day price history with gradient backgrounds and smooth animations.

## 🎨 Customization

### Change Update Interval
Modify the `UPDATE_INTERVAL` in `script.js`:

```javascript
const CONFIG = {
    UPDATE_INTERVAL: 30000, // Change to 60000 for 1 minute
    // ... other config
};
```

### Change Number of Coins
Modify `COINS_PER_PAGE`:

```javascript
const CONFIG = {
    COINS_PER_PAGE: 50, // Change to 100 for more coins
    // ... other config
};
```

### Change Currency
Modify `CURRENCY`:

```javascript
const CONFIG = {
    CURRENCY: 'usd', // Change to 'eur', 'gbp', etc.
    // ... other config
};
```

### Color Scheme
Edit CSS variables in `style.css`:

```css
:root {
    --primary-color: #6366f1; /* Change primary color */
    --secondary-color: #8b5cf6; /* Change secondary color */
    /* ... other colors */
}
```

## 📱 Responsive Breakpoints

- **Desktop**: > 768px
- **Tablet**: 481px - 768px
- **Mobile**: ≤ 480px

## 🧪 Testing with Dummy Data

If you want to test without the API, uncomment this line in `script.js`:

```javascript
// Uncomment to use dummy data
useDummyData();
```

This will load sample data for 5 cryptocurrencies.

## 🛠️ Technologies Used

- **HTML5**: Semantic structure
- **CSS3**: Modern styling with CSS Grid and Flexbox
- **JavaScript (ES6+)**: Fetch API, Async/Await
- **Chart.js**: Interactive price charts
- **Font Awesome**: Icons
- **CoinGecko API**: Live cryptocurrency data

## 🔧 Browser Compatibility

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

## 📊 Data Displayed

For each cryptocurrency, the app shows:

1. **Rank**: Position by market cap
2. **Coin Info**: Logo and name
3. **Symbol**: Ticker symbol (BTC, ETH, etc.)
4. **Current Price**: In USD
5. **24h Change**: Percentage change with color coding
6. **Market Cap**: Total market capitalization
7. **24h Volume**: Trading volume

## 🐛 Troubleshooting

### Data Not Loading?

1. **Check internet connection**
2. **Check browser console** (F12) for errors
3. **API rate limit**: Wait a minute and refresh
4. **CORS issues**: Some browsers may block API calls when opening HTML files directly. Use a local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Then visit: http://localhost:8000
   ```

### Chart Not Displaying?

1. Ensure Chart.js CDN is loading
2. Check browser console for errors
3. Try selecting a different coin from the dropdown

## 📝 Code Comments

All code is heavily commented to explain:
- What each function does
- How the API integration works
- How data flows through the app
- Formatting and utility functions

## 🚀 Future Enhancements

Possible additions:
- [ ] Add more chart timeframes (1h, 24h, 30d, 1y)
- [ ] Cryptocurrency comparison tool
- [ ] Price alerts and notifications
- [ ] Favorites/Watchlist feature
- [ ] Dark/Light theme toggle
- [ ] Multiple currency support
- [ ] Export data to CSV
- [ ] Portfolio tracker

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork this project and add your own features!

## 📚 Resources

- [CoinGecko API Documentation](https://www.coingecko.com/en/api/documentation)
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)
- [MDN Web Docs - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

## ⚠️ Disclaimer

This app is for educational and informational purposes only. Cryptocurrency prices are highly volatile. Always do your own research before making investment decisions.

---

**Built with ❤️ using HTML, CSS, and JavaScript**
