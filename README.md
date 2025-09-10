# Stock Price Checker App

A web application that displays stock prices, historical data, and calculates investment profits/losses.

## Features

- **Real-time Stock Data**: Fetches current and historical stock prices from Alpha Vantage API
- **Candlestick Charts**: Interactive price charts showing open, high, low, close prices
- **Profit Calculation**: Calculates profit/loss based on purchase price and number of shares
- **Responsive Design**: Clean, modern UI that works on desktop and mobile devices
- **30-Day History**: Displays the last 30 days of trading data
- **Input Preservation**: Form inputs remain visible and highlighted after submission

## Technologies Used

- **Backend**: Node.js with Express.js
- **Frontend**: Vanilla JavaScript with Chart.js for candlestick charts
- **API**: Alpha Vantage for stock market data
- **Styling**: CSS Grid and modern design principles

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd stock1-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## Usage

### Basic Stock Lookup

1. Enter a stock symbol (e.g., MSFT, AAPL, GOOGL)
2. Click "Get Stock Price" to see current price and historical data

### Profit Calculation

1. Enter the stock symbol
2. Provide your purchase price (per share)
3. Enter the number of shares you purchased
4. Click "Get Stock Price" to see:
   - Current market price
   - Your purchase details
   - Total investment amount
   - Current portfolio value
   - Profit/loss amount and percentage

### Sample Stock Symbols

- **MSFT** - Microsoft Corporation
- **AAPL** - Apple Inc.
- **GOOGL** - Alphabet Inc. (Google)
- **TSLA** - Tesla Inc.
- **AMZN** - Amazon.com Inc.
- **NFLX** - Netflix Inc.

## API Configuration

The app uses the Alpha Vantage API with a demo API key. For production use:

1. Get your free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Replace the API key in `server.js`:
   ```javascript
   const apiKey = 'YOUR_API_KEY_HERE';
   ```

## Project Structure

```
stock1-app/
├── public/
│   ├── index.html      # Main HTML page
│   ├── app.js          # Client-side JavaScript
│   └── (styles inline in HTML)
├── server.js           # Express server with API integration
├── package.json        # Project dependencies
└── README.md          # This file
```

## Features in Detail

### Data Display

- **Current Price**: Shows the latest closing price
- **Historical Table**: 30 days of OHLC (Open, High, Low, Close) data
- **Interactive Chart**: Candlestick chart with hover tooltips
- **Investment Summary**: Detailed breakdown of your investment performance

### Error Handling

- Invalid stock symbols show clear error messages
- Network issues are gracefully handled
- Form validation ensures proper input format

### Performance

- Data is limited to 30 days for optimal performance
- Charts are responsive and load quickly
- Server-side data processing reduces client load

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Limitations

- API rate limits may apply with the demo key
- Historical data is limited to 30 days
- Real-time data may have a 15-20 minute delay

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational and personal use. Please check Alpha Vantage's terms of service for API usage restrictions.

## Support

For issues or questions:
1. Check the browser console for error messages
2. Verify your internet connection
3. Ensure the stock symbol is valid
4. Check if API rate limits have been reached

## Future Enhancements

- [ ] User authentication and portfolio tracking
- [ ] Multiple stock comparison
- [ ] Email alerts for price targets
- [ ] Export data to CSV/Excel
- [ ] Mobile app version
- [ ] Additional technical indicators