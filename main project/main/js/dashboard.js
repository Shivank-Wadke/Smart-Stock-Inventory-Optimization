/**
 * Dashboard Logic - Handles Counters, Data, and Live Feed Simulation
 */

document.addEventListener('DOMContentLoaded', () => {
    AppLayout.init('dashboard', 'Dashboard Overview');

    const totalProductsEl = document.getElementById('total-products');
    const inventoryValueEl = document.getElementById('inventory-value');
    const lowStockCountEl = document.getElementById('low-stock-count');
    const activityTableBody = document.querySelector('#activity-table tbody');
    const feedContainer = document.getElementById('live-feed');

    let products = [];
    let feedItems = [
        { type: 'added', icon: 'bx-plus-circle', title: 'New Arrival: iPad Pro', time: 'Just now' },
        { type: 'warning', icon: 'bx-error-circle', title: 'Low Stock: Smart Watch', time: '5 mins ago' },
        { type: 'removed', icon: 'bx-minus-circle', title: 'Stock Removed: Old Cables', time: '12 mins ago' },
        { type: 'added', icon: 'bx-plus-circle', title: 'Restock: Gaming Mouse', time: '1 hour ago' }
    ];

    const animateCount = (element, value, prefix = '') => {
        const duration = 700;
        const start = Number(element.textContent.replace(/[^0-9.-]+/g, '')) || 0;
        const end = value;
        const range = end - start;
        const stepTime = Math.max(Math.floor(duration / Math.abs(range || 1)), 16);
        let current = start;
        const increment = range > 0 ? 1 : -1;

        const run = () => {
            current += increment;
            element.innerText = `${prefix}${current}`;
            if ((increment > 0 && current < end) || (increment < 0 && current > end)) {
                setTimeout(run, stepTime);
            } else {
                element.innerText = `${prefix}${end}`;
            }
        };

        run();
    };

    const renderFeed = () => {
        feedContainer.innerHTML = '';
        feedItems.slice(0, 5).forEach((item, i) => {
            const div = document.createElement('div');
            div.className = `feed-item ${item.type}`;
            div.style.animation = `slideUp 0.4s ease forwards ${i * 0.1}s`;
            div.style.opacity = '0';
            div.innerHTML = `
                <div class="feed-icon"><i class='bx ${item.icon}'></i></div>
                <div class="feed-details">
                    <h4>${item.title}</h4>
                    <p>${item.time}</p>
                </div>
            `;
            feedContainer.appendChild(div);
        });
    };

    const renderActivityTable = () => {
        activityTableBody.innerHTML = '';
        if (!products.length) return;

        const recentProducts = [...products]
            .sort((a, b) => new Date(b.lastUpdated || b.createdAt || 0) - new Date(a.lastUpdated || a.createdAt || 0))
            .slice(0, 5);

        recentProducts.forEach((product, index) => {
            const status = product.stock === 0 ? 'Out of Stock' : product.stock <= (product.threshold || 10) ? 'Low Stock' : 'In Stock';
            const statusClass = product.stock === 0 ? 'danger' : product.stock <= (product.threshold || 10) ? 'warning' : 'success';
            const tr = document.createElement('tr');
            tr.style.animation = `fadeIn 0.5s ease forwards ${index * 0.08}s`;
            tr.style.opacity = '0';
            tr.innerHTML = `
                <td><strong>#PRD-${product.id}</strong></td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td><span class="status-badge ${statusClass}"><i class='bx bxs-circle'></i> ${status}</span></td>
                <td><span style="color: var(--text-muted); font-size: 0.8rem;">${new Date(product.lastUpdated || product.createdAt || Date.now()).toLocaleString()}</span></td>
            `;
            activityTableBody.appendChild(tr);
        });
    };

    const updateKpiValues = () => {
        const totalProducts = products.length;
        const lowStockCount = products.filter(p => Number(p.stock) < (Number(p.threshold) || 10)).length;
        const inventoryValue = products.reduce((sum, product) => {
            const price = Number(product.price) || 0;
            const stock = Number(product.stock) || 0;
            return sum + price * stock;
        }, 0);

        animateCount(totalProductsEl, totalProducts);
        animateCount(lowStockCountEl, lowStockCount);
        inventoryValueEl.textContent = Math.round(inventoryValue).toLocaleString('en-IN');
    };

    const addFeedItem = (title, type = 'added') => {
        feedItems.unshift({ type, icon: type === 'removed' ? 'bx-minus-circle' : type === 'warning' ? 'bx-error-circle' : 'bx-plus-circle', title, time: 'Just now' });
        feedItems = feedItems.slice(0, 5);
        renderFeed();
    };

    const refreshDashboard = async () => {
        try {
            const response = await fetch('/products');
            if (!response.ok) {
                throw new Error('Failed to fetch products');
            }
            products = await response.json();
            updateKpiValues();
            renderActivityTable();
        } catch (error) {
            console.error('Dashboard refresh error:', error);
        }
    };

    const connectWebSocket = () => {
        const ws = new WebSocket('ws://localhost:8080');

        ws.addEventListener('open', () => {
            console.log('Dashboard WebSocket connected');
        });

        ws.addEventListener('message', (event) => {
            try {
                const message = JSON.parse(event.data);
                if (message.type === 'product_update') {
                    addFeedItem(`Product updated: ${message.data.name}`, 'warning');
                } else if (message.type === 'stock_update') {
                    addFeedItem(`Stock updated: ${message.data.productName} (${message.data.newStock} remaining)`, message.data.newStock === 0 ? 'removed' : 'added');
                } else if (message.type === 'sale') {
                    addFeedItem(`Sale recorded: ${message.data.productId} sold`, 'removed');
                }
                refreshDashboard();
            } catch (error) {
                console.error('Dashboard WebSocket parse error:', error);
            }
        });

        ws.addEventListener('close', () => {
            console.log('Dashboard WebSocket disconnected, reconnecting...');
            setTimeout(connectWebSocket, 3000);
        });

        ws.addEventListener('error', (error) => {
            console.error('Dashboard WebSocket error:', error);
            ws.close();
        });
    };

    refreshDashboard();
    connectWebSocket();
});
