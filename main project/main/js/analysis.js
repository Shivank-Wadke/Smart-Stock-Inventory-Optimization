/**
 * Analysis Logic - Chart.js integrations
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('Analysis page loaded');
    AppLayout.init('analysis', 'Data Analysis');

    // Chart Defaults for dark theme
    Chart.defaults.color = '#cbd5e1';
    Chart.defaults.font.family = "'Poppins', sans-serif";
    Chart.defaults.scale.grid.color = 'rgba(255, 255, 255, 0.05)';

    // 1. Revenue Chart (Line)
    const ctxRevenue = document.getElementById('revenueChart');
    console.log('Revenue chart element:', ctxRevenue);
    if (ctxRevenue) {
        console.log('Creating revenue chart...');
        try {
            const revenueChart = new Chart(ctxRevenue, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
                    datasets: [{
                        label: 'Revenue (₹)',
                        data: [45000, 52000, 48000, 61000, 59000, 75000, 84230],
                        borderColor: '#00f2fe',
                        backgroundColor: 'rgba(0, 242, 254, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#0f172a',
                        pointBorderColor: '#00f2fe',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(15, 23, 42, 0.9)',
                            titleColor: '#fff',
                            bodyColor: '#cbd5e1',
                            borderColor: 'rgba(255, 255, 255, 0.1)',
                            borderWidth: 1,
                            padding: 12
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return '₹' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
            console.log('Revenue chart created successfully');
        } catch (error) {
            console.error('Error creating revenue chart:', error);
        }
    }

    // 2. Category Chart (Doughnut)
    const ctxCategory = document.getElementById('categoryChart');
    console.log('Category chart element:', ctxCategory);
    if (ctxCategory) {
        console.log('Creating category chart...');
        try {
            const categoryChart = new Chart(ctxCategory, {
                type: 'doughnut',
                data: {
                    labels: ['Electronics', 'Fitness', 'Footwear', 'Groceries'],
                    datasets: [{
                        data: [45, 20, 25, 10],
                        backgroundColor: [
                            '#00f2fe',
                            '#00b09b',
                            '#f093fb',
                            '#f6d365'
                        ],
                        borderWidth: 0,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 20,
                                usePointStyle: true,
                                pointStyle: 'circle'
                            }
                        }
                    }
                }
            });
            console.log('Category chart created successfully');

            // Fetch real analytics data
            const backendUrl = 'http://localhost:3000';
            const fetchAnalytics = async () => {
                try {
                    const response = await fetch(`${backendUrl}/analytics`);
                    if (!response.ok) return;
                    const analytics = await response.json();
                    if (analytics.length) {
                        const sample = analytics.slice(0, 4);
                        categoryChart.data.labels = sample.map(item => item.category);
                        categoryChart.data.datasets[0].data = sample.map(item => item.totalStock);
                        categoryChart.update();
                        console.log('Analytics data updated');
                    }
                } catch (error) {
                    console.warn('Analytics fetch failed, using static chart values.', error);
                }
            };

            fetchAnalytics();
        } catch (error) {
            console.error('Error creating category chart:', error);
        }
    }

    // 3. Stock vs Forecast Chart (Bar)
    const ctxStock = document.getElementById('stockChart');
    console.log('Stock chart element:', ctxStock);
    if (ctxStock) {
        console.log('Creating stock chart...');
        try {
            const stockChart = new Chart(ctxStock, {
                type: 'bar',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
                    datasets: [
                        {
                            label: 'Actual Stock',
                            data: [1200, 1150, 1050, 950, 800, 750],
                            backgroundColor: '#fe5196',
                            borderRadius: 4
                        },
                        {
                            label: 'Forecasted Demand',
                            data: [1180, 1100, 1080, 1000, 850, 800],
                            backgroundColor: 'rgba(79, 172, 254, 0.5)',
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                            align: 'end'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
            console.log('Stock chart created successfully');
        } catch (error) {
            console.error('Error creating stock chart:', error);
        }
    }
});
