/**
 * Alerts Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    AppLayout.init('alerts', 'System Alerts');

    // 1. Alert Type Selection
    let selectedAlertType = 'info';
    const typeBtns = document.querySelectorAll('.type-btn');
    
    typeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            typeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedAlertType = btn.getAttribute('data-type');
        });
    });

    const backendUrl = 'http://localhost:3000';

    const checkBackend = async () => {
        try {
            const health = await fetch(`${backendUrl}/health`, { cache: 'no-cache' });
            return health.ok;
        } catch (error) {
            console.error('Backend health check error:', error);
            return false;
        }
    };

    // 2. Initial Alerts Data
    let alertsData = [
        { type: 'info', title: 'System Ready', time: 'Now', message: 'Dashboard started. Backend status unknown until checked.' }
    ];

    const fetchAlerts = async () => {
        if (!(await checkBackend())) {
            alertsData = [{ type: 'danger', title: 'Backend Offline', time: 'Now', message: 'Start backend with npm start on port 3000 to enable live alerts.' }];
            renderAlerts();
            return;
        }

        try {
            const response = await fetch(`${backendUrl}/alerts`);
            if (!response.ok) {
                throw new Error(`Alert endpoint ${response.status}`);
            }
            const data = await response.json();
            if (data.lowStockItems && data.lowStockItems.length) {
                alertsData = data.lowStockItems.map(item => ({
                    type: 'warning',
                    title: `Low Stock: ${item.name}`,
                    time: 'Just checked',
                    message: `Stock level: ${item.stock} units.`
                }));
            } else {
                alertsData = [{ type: 'success', title: 'All Stocks Healthy', time: 'Now', message: 'No low-stock items detected.' }];
            }
            renderAlerts();
        } catch (error) {
            console.error('Error fetching alerts:', error);
            alert('Could not reach backend alerts endpoint.');
        }
    };

    fetchAlerts();

    const alertList = document.getElementById('alert-list');

    const renderAlerts = () => {
        alertList.innerHTML = '';
        alertsData.forEach((alert, index) => {
            
            let iconText = '';
            if (alert.type === 'urgent') iconText = "<i class='bx bx-error-circle' style='color: var(--accent-danger); font-size: 1.2rem; margin-right: 8px;'></i>";
            if (alert.type === 'warning') iconText = "<i class='bx bx-error' style='color: var(--accent-warning); font-size: 1.2rem; margin-right: 8px;'></i>";
            if (alert.type === 'info') iconText = "<i class='bx bx-info-circle' style='color: var(--accent-primary); font-size: 1.2rem; margin-right: 8px;'></i>";

            const div = document.createElement('div');
            div.className = `alert-card ${alert.type}`;
            div.style.animation = `fadeIn 0.3s ease forwards ${index * 0.1}s`;
            div.style.opacity = '0';
            
            div.innerHTML = `
                <div class="alert-header">
                    <div class="alert-title" style="display: flex; align-items: center;">
                        ${iconText} ${alert.title}
                    </div>
                    <div class="alert-time">${alert.time}</div>
                </div>
                <div class="alert-body">
                    ${alert.message}
                </div>
            `;
            
            alertList.appendChild(div);
        });
    };

    renderAlerts();

    // 3. Send Alert simulation
    const form = document.getElementById('send-alert-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const subject = document.getElementById('alert-subject').value;
        const message = document.getElementById('alert-message').value;

        const newAlert = {
            type: selectedAlertType,
            title: subject,
            time: 'Just now',
            message: message
        };

        // Add to top of list
        alertsData.unshift(newAlert);
        renderAlerts();

        // Reset form
        form.reset();
        
        // Reset type to info
        typeBtns.forEach(b => b.classList.remove('active'));
        document.querySelector('.type-btn[data-type="info"]').classList.add('active');
        selectedAlertType = 'info';

        alert('Alert broadcasted successfully! (Simulation)');
    });
});
