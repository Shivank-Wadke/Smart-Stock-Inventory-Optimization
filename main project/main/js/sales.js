/**
 * Sales History Logic - Enhanced UI
 */

document.addEventListener('DOMContentLoaded', () => {
    AppLayout.init('sales', 'Sales History');

    const salesTableBody = document.getElementById('salesTableBody');
    const productFilter = document.getElementById('productFilter');
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const minAmountInput = document.getElementById('minAmount');
    const chartPeriodSelect = document.getElementById('chartPeriod');
    const refreshBtn = document.getElementById('refreshBtn');
    const exportBtn = document.getElementById('exportBtn');
    const printBtn = document.getElementById('printBtn');

    // Summary elements
    const totalSalesEl = document.getElementById('totalSales');
    const totalRevenueEl = document.getElementById('totalRevenue');
    const totalItemsEl = document.getElementById('totalItems');
    const avgOrderValueEl = document.getElementById('avgOrderValue');

    let products = [];
    let salesHistory = [];
    let salesTrendChart = null;

    // Initialize Chart.js
    Chart.defaults.color = '#cbd5e1';
    Chart.defaults.font.family = "'Poppins', sans-serif";
    Chart.defaults.scale.grid.color = 'rgba(255, 255, 255, 0.05)';

    // Load products for filter
    async function loadProducts() {
        try {
            const response = await fetch('http://localhost:3000/products');
            if (!response.ok) throw new Error('Failed to load products');

            products = await response.json();
            productFilter.innerHTML = '<option value="">All Products</option>' +
                products.map(product => `<option value="${product.id}">${product.name}</option>`).join('');
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    // Load sales history
    async function loadSalesHistory() {
        try {
            salesTableBody.innerHTML = '<tr><td colspan="7" class="loading"><div class="loading-spinner"></div> Loading sales history...</td></tr>';

            const productId = productFilter.value;
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;
            const minAmount = minAmountInput.value;

            const params = new URLSearchParams();
            if (productId) params.append('productId', productId);
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const response = await fetch(`http://localhost:3000/sales-history?${params}`);
            if (!response.ok) throw new Error('Failed to load sales history');

            salesHistory = await response.json();

            // Apply client-side filtering for min amount
            if (minAmount) {
                salesHistory = salesHistory.filter(sale => sale.totalAmount >= parseFloat(minAmount));
            }

            displaySalesHistory(salesHistory);
            updateSummary(salesHistory);
            updateSalesTrendChart(salesHistory);
        } catch (error) {
            console.error('Error loading sales history:', error);
            salesTableBody.innerHTML = `<tr><td colspan="7" class="error"><i class='bx bx-error-circle'></i> Error loading sales history: ${error.message}</td></tr>`;
        }
    }

    // Display sales history
    function displaySalesHistory(sales) {
        if (sales.length === 0) {
            salesTableBody.innerHTML = '<tr><td colspan="7" class="no-data"><i class=\'bx bx-inbox\'></i> No sales records found</td></tr>';
            return;
        }

        salesTableBody.innerHTML = sales.map(sale => {
            const timestamp = new Date(sale.timestamp).toLocaleString();
            const product = products.find(p => p.id === sale.productId);
            const productName = product ? product.name : `Product ${sale.productId}`;
            const unitPrice = product ? product.price : 0;
            const costPrice = product ? product.costPrice : 0;
            const profit = (unitPrice - costPrice) * sale.quantity;

            return `
                <tr class="scale-in">
                    <td>${timestamp}</td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <i class='bx bx-package' style="color: var(--accent-primary);"></i>
                            ${productName}
                        </div>
                    </td>
                    <td><span class="status-badge status-completed">${sale.quantity}</span></td>
                    <td>₹${unitPrice.toLocaleString()}</td>
                    <td><strong style="color: var(--accent-success);">₹${sale.totalAmount.toLocaleString()}</strong></td>
                    <td>${sale.userId}</td>
                    <td style="color: ${profit >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)'};">
                        ${profit >= 0 ? '+' : ''}₹${profit.toLocaleString()}
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Update summary statistics
    function updateSummary(sales) {
        const totalSales = sales.length;
        const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
        const totalItems = sales.reduce((sum, sale) => sum + sale.quantity, 0);
        const avgOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

        // Animate numbers
        animateNumber(totalSalesEl, totalSales);
        animateNumber(totalRevenueEl, totalRevenue, '₹');
        animateNumber(totalItemsEl, totalItems);
        animateNumber(avgOrderValueEl, avgOrderValue, '₹', 2);
    }

    // Animate number counting
    function animateNumber(element, target, prefix = '', decimals = 0) {
        const start = parseFloat(element.textContent.replace(/[^\d.-]/g, '')) || 0;
        const duration = 1000;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const current = start + (target - start) * progress;
            element.textContent = prefix + current.toLocaleString(undefined, {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    // Update sales trend chart
    function updateSalesTrendChart(sales) {
        const period = parseInt(chartPeriodSelect.value);
        const now = new Date();
        const startDate = new Date(now.getTime() - (period * 24 * 60 * 60 * 1000));

        // Filter sales for the selected period
        const filteredSales = sales.filter(sale =>
            new Date(sale.timestamp) >= startDate
        );

        // Group by date
        const dailyData = {};
        filteredSales.forEach(sale => {
            const date = new Date(sale.timestamp).toISOString().split('T')[0];
            if (!dailyData[date]) {
                dailyData[date] = { revenue: 0, count: 0 };
            }
            dailyData[date].revenue += sale.totalAmount;
            dailyData[date].count += 1;
        });

        // Create chart data
        const labels = [];
        const revenueData = [];
        const countData = [];

        for (let i = period - 1; i >= 0; i--) {
            const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

            const dayData = dailyData[dateStr] || { revenue: 0, count: 0 };
            revenueData.push(dayData.revenue);
            countData.push(dayData.count);
        }

        const ctx = document.getElementById('salesTrendChart');
        if (salesTrendChart) {
            salesTrendChart.destroy();
        }

        salesTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Revenue (₹)',
                    data: revenueData,
                    borderColor: 'var(--accent-primary)',
                    backgroundColor: 'rgba(0, 242, 254, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: 'var(--bg-dark)',
                    pointBorderColor: 'var(--accent-primary)',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    yAxisID: 'y'
                }, {
                    label: 'Transactions',
                    data: countData,
                    borderColor: 'var(--accent-secondary)',
                    backgroundColor: 'rgba(79, 172, 254, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: 'var(--bg-dark)',
                    pointBorderColor: 'var(--accent-secondary)',
                    pointBorderWidth: 2,
                    pointRadius: 3,
                    pointHoverRadius: 5,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                if (context.datasetIndex === 0) {
                                    return `Revenue: ₹${context.parsed.y.toLocaleString()}`;
                                } else {
                                    return `Transactions: ${context.parsed.y}`;
                                }
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Revenue (₹)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Transactions'
                        },
                        grid: {
                            drawOnChartArea: false,
                        }
                    }
                }
            }
        });
    }

    // Event listeners
    productFilter.addEventListener('change', loadSalesHistory);
    startDateInput.addEventListener('change', loadSalesHistory);
    endDateInput.addEventListener('change', loadSalesHistory);
    minAmountInput.addEventListener('input', loadSalesHistory);
    chartPeriodSelect.addEventListener('change', () => updateSalesTrendChart(salesHistory));

    refreshBtn.addEventListener('click', () => {
        loadProducts();
        loadSalesHistory();
    });

    exportBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('http://localhost:3000/export/sales?format=csv');
            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sales-history-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            // Show success message
            showNotification('Export completed successfully!', 'success');
        } catch (error) {
            showNotification('Export failed: ' + error.message, 'error');
        }
    });

    printBtn.addEventListener('click', () => {
        window.print();
    });

    // Notification system
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class='bx bx-${type === 'success' ? 'check-circle' : type === 'error' ? 'error-circle' : 'info-circle'}'></i>
            ${message}
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-card);
            border: 1px solid ${type === 'success' ? 'var(--accent-success)' : type === 'error' ? 'var(--accent-danger)' : 'var(--accent-primary)'};
            color: var(--text-primary);
            padding: 16px 20px;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-glow);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInRight 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Real-time updates
    connectWebSocket();

    function connectWebSocket() {
        const ws = new WebSocket('ws://localhost:8080');

        ws.onopen = () => {
            console.log('Connected to sales WebSocket');
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'sale') {
                // Refresh sales history when new sale is recorded
                loadSalesHistory();
                showNotification('New sale recorded!', 'success');
            }
        };

        ws.onclose = () => {
            console.log('WebSocket disconnected, reconnecting...');
            setTimeout(connectWebSocket, 5000);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };
    }

    // Set default date range (last 60 days)
    const today = new Date();
    const sixtyDaysAgo = new Date(today.getTime() - (60 * 24 * 60 * 60 * 1000));
    startDateInput.value = sixtyDaysAgo.toISOString().split('T')[0];
    endDateInput.value = today.toISOString().split('T')[0];

    // Initial load
    loadProducts();
    loadSalesHistory();
});