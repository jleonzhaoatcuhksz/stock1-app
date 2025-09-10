const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.post('/getStockPrice', async (req, res) => {
  try {
    const { symbol, purchasePrice, shares } = req.body;
    const upperSymbol = symbol.toUpperCase();
    
    // Alpha Vantage API with provided API key
    const apiKey = 'LCH793C5NT8GWIB0';
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${upperSymbol}&apikey=${apiKey}&outputsize=compact`;
    
    const response = await axios.get(url, {
      timeout: 10000
    });

    const data = response.data;
    
    console.log('Full API Response:', JSON.stringify(data, null, 2));
    
    if (data['Time Series (Daily)']) {
      const timeSeries = data['Time Series (Daily)'];
      const dailyPrices = [];
      
      // Get the last 30 days of data - ensure proper date sorting and limitation
      const dates = Object.keys(timeSeries)
        .sort((a, b) => new Date(b) - new Date(a)) // Sort dates in descending order (newest first)
        .slice(0, 30); // Take only the first 30 (most recent) dates
      
      console.log('Total dates available:', Object.keys(timeSeries).length);
      console.log('Dates being processed:', dates.length);
      console.log('Date range:', dates[0], 'to', dates[dates.length - 1]);
      
      dates.forEach(date => {
        const dayData = timeSeries[date];
        dailyPrices.push({
          date: date,
          open: parseFloat(dayData['1. open']),
          high: parseFloat(dayData['2. high']),
          low: parseFloat(dayData['3. low']),
          close: parseFloat(dayData['4. close']),
          volume: parseInt(dayData['5. volume'])
        });
      });
      
      // Get latest price info
      const latestDate = dates[0];
      const latestData = timeSeries[latestDate];
      
      const responseData = {
        success: true,
        symbol: upperSymbol,
        latestPrice: parseFloat(latestData['4. close']),
        latestDate: latestDate,
        dailyPrices: dailyPrices,
        timestamp: new Date().toISOString()
      };
      
      // Add profit calculation data if provided
      if (purchasePrice && shares) {
        responseData.purchasePrice = parseFloat(purchasePrice);
        responseData.shares = parseInt(shares);
      }
      
      res.json(responseData);
    } else if (data['Global Quote']) {
      // Fallback to global quote if daily series not available
      const quote = data['Global Quote'];
      res.json({
        success: true,
        symbol: upperSymbol,
        latestPrice: quote['05. price'],
        latestDate: new Date().toISOString().split('T')[0],
        dailyPrices: [{
          date: new Date().toISOString().split('T')[0],
          open: quote['02. open'],
          high: quote['03. high'],
          low: quote['04. low'],
          close: quote['05. price'],
          volume: quote['06. volume']
        }],
        timestamp: new Date().toISOString()
      });
    } else if (data['Note'] || data['Information']) {
      // API rate limit or other issues
      res.json({
        success: false,
        error: 'API rate limit reached. Please try again in a moment.'
      });
    } else {
      res.json({
        success: false,
        error: 'Stock symbol not found or invalid data received'
      });
    }
    
  } catch (error) {
    console.error('API Error:', error.message);
    
    res.json({
      success: false,
      error: 'Error fetching stock data. Please try again.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});