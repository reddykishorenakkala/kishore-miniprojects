# Stock Market Dashboard

A responsive, real-time updated stock market dashboard built with **HTML, CSS, and Vanilla JavaScript**.

## Features
- **Real-time Updates**: Simulated stock price changes every 5 seconds.
- **Interactive Charts**: Visualizes stock history using [Chart.js](https://www.chartjs.org/).
- **Watchlist**: Track your favorite stocks (persisted in local storage).
- **Search**: Dynamically filter and find stocks.
- **Dark Mode UI**: Modern, glassmorphism-inspired design.

## Project Structure
- `index.html`: Main dashboard structure.
- `style.css`: All styling, animations, and responsive layout rules.
- `script.js`: Logic for data simulation, fetching, and DOM updates.

## How to Run
1. Simply open `index.html` in any modern web browser.
2. No server or installation required for the mock data version.

## Switching to Real API (Alpha Vantage)
By default, this project uses **Mock Data** to prevent hitting API rate limits during development. To use real data:

1. Get a free API Key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key).
2. Open `script.js`.
3. Change the configuration at the top of the file:
   ```javascript
   const useMockData = false;
   const apiKey = 'YOUR_ACTUAL_API_KEY';
   ```
4. **Note**: The free tier of Alpha Vantage has a limit of 5 calls per minute. The code may need debouncing or caching adjustments for heavy usage.

## Customizing
- **Stocks**: Add more dummy stocks in the `mockStocks` array in `script.js`.
- **Theme**: Modify CSS variables in `style.css` (e.g., `--accent-color`).
