// Stock Price Checker Application
document.addEventListener('DOMContentLoaded', function() {
    const stockForm = document.getElementById('stockForm');
    const resultDiv = document.getElementById('result');
    const symbolInput = document.getElementById('symbol');
    const purchasePriceInput = document.getElementById('purchasePrice');
    const sharesInput = document.getElementById('shares');
    
    if (!stockForm || !resultDiv || !symbolInput) {
        console.error('Required elements not found');
        return;
    }
    
    // Focus on input field when page loads
    symbolInput.focus();
    
    stockForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const symbol = symbolInput.value.trim();
        const purchasePrice = parseFloat(purchasePriceInput.value);
        const shares = parseInt(sharesInput.value);
        
        if (!symbol) {
            showError('Please enter a stock symbol');
            symbolInput.focus();
            return;
        }
        
        // Validate optional profit calculation inputs
        let calculateProfit = false;
        if (purchasePriceInput.value || sharesInput.value) {
            if (!purchasePriceInput.value || !sharesInput.value) {
                showError('Please provide both purchase price and number of shares for profit calculation');
                return;
            }
            if (purchasePrice <= 0 || shares <= 0) {
                showError('Purchase price and number of shares must be positive values');
                return;
            }
            calculateProfit = true;
        }
        
        resultDiv.innerHTML = '<div class="loading" role="status" aria-live="polite">Loading...</div>';
        
        try {
            const response = await fetch('/getStockPrice', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    symbol: symbol.toUpperCase(),
                    purchasePrice: calculateProfit ? purchasePrice : null,
                    shares: calculateProfit ? shares : null
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                displayStockData(data);
            } else {
                showError(data.error || 'Error fetching stock data');
                symbolInput.focus();
            }
        } catch (error) {
            showError('Network error: Please check your connection and try again');
            console.error('Fetch error:', error);
            symbolInput.focus();
        }
        
        // Keep the input values visible after submission with visual indicators
        if (purchasePriceInput.value) {
            purchasePriceInput.style.border = '2px solid #667eea';
            purchasePriceInput.style.backgroundColor = '#f8f9ff';
        }
        if (sharesInput.value) {
            sharesInput.style.border = '2px solid #667eea';
            sharesInput.style.backgroundColor = '#f8f9ff';
        }
    });
    
    function displayStockData(data) {
        let pricesHtml = `
            <div class="success" role="status" aria-live="polite">
                💰 Current price of ${data.symbol}: $${data.latestPrice}
                <div style="font-size: 14px; color: #666; margin-top: 5px;">
                    As of ${data.latestDate}
                </div>
            </div>
        `;
        
        // Add profit calculation if purchase data is available
        if (data.purchasePrice && data.shares) {
            const totalInvestment = data.purchasePrice * data.shares;
            const currentValue = data.latestPrice * data.shares;
            const profit = currentValue - totalInvestment;
            const profitPercentage = (profit / totalInvestment * 100).toFixed(2);
            const isProfit = profit >= 0;
            
            pricesHtml += `
                <div style="margin-top: 15px; padding: 12px; background: ${isProfit ? '#d4edda' : '#f8d7da'}; border: 1px solid ${isProfit ? '#c3e6cb' : '#f5c6cb'}; border-radius: 4px;">
                    <h3 style="margin: 0 0 10px 0; color: ${isProfit ? '#155724' : '#721c24'};">📊 Investment Summary</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px;">
                        <div><strong>Stock Symbol:</strong></div>
                        <div style="text-align: right;">${data.symbol}</div>
                        <div><strong>Purchase Price:</strong></div>
                        <div style="text-align: right;">$${data.purchasePrice.toFixed(2)}</div>
                        <div><strong>Number of Shares:</strong></div>
                        <div style="text-align: right;">${data.shares.toLocaleString()}</div>
                        <div><strong>Total Investment:</strong></div>
                        <div style="text-align: right;">$${totalInvestment.toFixed(2)}</div>
                        <div><strong>Current Price:</strong></div>
                        <div style="text-align: right;">$${data.latestPrice.toFixed(2)}</div>
                        <div><strong>Current Value:</strong></div>
                        <div style="text-align: right;">$${currentValue.toFixed(2)}</div>
                        <div><strong>Profit/Loss:</strong></div>
                        <div style="text-align: right; color: ${isProfit ? '#155724' : '#721c24'}; font-weight: bold;">
                            ${isProfit ? '+' : ''}$${profit.toFixed(2)} (${isProfit ? '+' : ''}${profitPercentage}%)
                        </div>
                    </div>
                </div>
            `;
        }
        
        pricesHtml += `
            <div style="margin-top: 20px;">
            <div style="margin-top: 20px;">
                <h3>📊 Price Chart</h3>
                <div style="height: 400px; overflow: hidden;">
                    <canvas id="priceChart" style="width: 100%; height: 400px; background: white; border-radius: 3px; padding: 2px;" 
                            aria-label="Stock price chart for ${data.symbol}" role="img"></canvas>
                </div>
            </div>
            <div style="margin-top: 20px;">
                <h3>📋 Last 30 Days Prices</h3>
                <div style="max-height: 200px; overflow-y: auto; margin-top: 8px;">
                    <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 5px; overflow: hidden;" 
                           aria-label="Stock prices for the last 30 days">
                        <thead>
                            <tr style="background: #667eea; color: white;">
                                <th scope="col" style="padding: 12px; text-align: left;">Date</th>
                                <th scope="col" style="padding: 12px; text-align: right;">Open</th>
                                <th scope="col" style="padding: 12px; text-align: right;">High</th>
                                <th scope="col" style="padding: 12px; text-align: right;">Low</th>
                                <th scope="col" style="padding: 12px; text-align: right;">Close</th>
                                <th scope="col" style="padding: 12px; text-align: right;">Volume</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        data.dailyPrices.forEach(price => {
            pricesHtml += `
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 10px;">${price.date}</td>
                    <td style="padding: 10px; text-align: right;">$${price.open}</td>
                    <td style="padding: 10px; text-align: right;">$${price.high}</td>
                    <td style="padding: 10px; text-align: right;">$${price.low}</td>
                    <td style="padding: 10px; text-align: right; font-weight: bold;">$${price.close}</td>
                    <td style="padding: 10px; text-align: right;">${Number(price.volume).toLocaleString()}</td>
                </tr>
            `;
        });
        
        pricesHtml += `
                        </tbody>
                    </table>
                </div>
            </div>
            <div style="margin-top: 10px; color: #666;">
                Last updated: ${new Date(data.timestamp).toLocaleString()}
            </div>
        `;
        
        resultDiv.innerHTML = pricesHtml;
        
        // Create chart with error handling
        try {
            createCleanPriceChart(data.dailyPrices, data.symbol);
        } catch (chartError) {
            console.error('Chart creation error:', chartError);
            showChartError(chartError.message);
        }
        
        // Focus on results for screen readers
        resultDiv.setAttribute('tabindex', '-1');
        resultDiv.focus();
    }
    
    function createCleanPriceChart(dailyPrices, symbol) {
        const ctx = document.getElementById('priceChart');
        if (!ctx) {
            throw new Error('Canvas element not found');
        }
        
        // Prepare data for candlestick chart - reverse to show chronological order
        const ohlcData = dailyPrices.map(price => ({
            x: new Date(price.date).getTime(), // Convert date to timestamp
            o: parseFloat(price.open),
            h: parseFloat(price.high),
            l: parseFloat(price.low),
            c: parseFloat(price.close)
        })).reverse(); // Reverse to show oldest to newest
        
        // Create candlestick chart
        new Chart(ctx, {
            type: 'candlestick',
            data: {
                datasets: [{
                    label: symbol,
                    data: ohlcData,
                    // Custom colors for bullish (green) and bearish (red) candles
                    backgroundColor: function(context) {
                        const item = ohlcData[context.dataIndex];
                        return item.c >= item.o ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)';
                    },
                    borderColor: function(context) {
                        const item = ohlcData[context.dataIndex];
                        return item.c >= item.o ? 'rgba(76, 175, 80, 1)' : 'rgba(244, 67, 54, 1)';
                    },
                    borderWidth: 1,
                    // Custom candlestick properties
                    whiskerWidth: 2,
                    whiskerLineWidth: 1,
                    candleLineWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const item = context.parsed || context.raw || ohlcData[context.dataIndex];
                                const o = parseFloat(item.o);
                                const h = parseFloat(item.h);
                                const l = parseFloat(item.l);
                                const c = parseFloat(item.c);
                                const isBullish = c >= o;
                                const change = ((c - o) / o * 100).toFixed(2);
                                return [
                                    `Open: $${o.toFixed(2)}`,
                                    `High: $${h.toFixed(2)}`,
                                    `Low: $${l.toFixed(2)}`,
                                    `Close: $${c.toFixed(2)}`,
                                    `Change: ${isBullish ? '+' : ''}${change}%`,
                                    isBullish ? '📈 Bullish' : '📉 Bearish'
                                ];
                            },
                            title: function(context) {
                                const item = context[0].parsed || context[0].raw || ohlcData[context[0].dataIndex];
                                return new Date(item.x).toLocaleDateString();
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        type: 'time',
                        time: {
                            unit: 'day',
                            displayFormats: {
                                day: 'MMM d'
                            }
                        },
                        title: {
                            display: true,
                            text: 'Date'
                        },
                        ticks: {
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: 10
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Price ($)'
                        },
                        beginAtZero: false,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toFixed(2);
                            }
                        }
                    }
                }
            }
        });
    }
    
    function showError(message) {
        resultDiv.innerHTML = `
            <div class="error" role="alert" aria-live="assertive">
                ❌ ${message}
            </div>
            <div style="margin-top: 10px;">
                Try symbols like: AAPL, MSFT, GOOGL, TSLA, AMZN, NFLX
            </div>
        `;
    }
    
    function showChartError(message) {
        const chartErrorDiv = document.createElement('div');
        chartErrorDiv.style.color = '#dc3545';
        chartErrorDiv.style.marginTop = '10px';
        chartErrorDiv.innerHTML = `Chart error: ${message}`;
        resultDiv.appendChild(chartErrorDiv);
    }
});