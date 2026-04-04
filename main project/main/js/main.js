/**
 * Smart Stock - Main App JS
 * Handles common layout (Sidebar, Header) injection and global interactions.
 */

const AppLayout = {
    injectSidebar: (activePageId) => {
        const sidebarHTML = `
            <aside class="sidebar" id="sidebar">
                <a href="dashboard.html" class="sidebar-logo">
                    <i class='bx bx-cube-alt'></i>
                    <span>Smart Stock</span>
                </a>
                
                <ul class="nav-menu">
                    <li class="nav-item ${activePageId === 'dashboard' ? 'active' : ''}">
                        <a href="dashboard.html" class="nav-link">
                            <i class='bx bx-grid-alt'></i>
                            <span>Dashboard</span>
                        </a>
                    </li>
                    <li class="nav-item ${activePageId === 'products' ? 'active' : ''}">
                        <a href="products.html" class="nav-link">
                            <i class='bx bx-box'></i>
                            <span>Products</span>
                        </a>
                    </li>
                    <li class="nav-item ${activePageId === 'analysis' ? 'active' : ''}">
                        <a href="analysis.html" class="nav-link">
                            <i class='bx bx-line-chart'></i>
                            <span>Analysis</span>
                        </a>
                    </li>
                    <li class="nav-item ${activePageId === 'alerts' ? 'active' : ''}">
                        <a href="alerts.html" class="nav-link">
                            <i class='bx bx-bell'></i>
                            <span>Alerts</span>
                        </a>
                    </li>
                    <li class="nav-item ${activePageId === 'reviews' ? 'active' : ''}">
                        <a href="reviews.html" class="nav-link">
                            <i class='bx bx-star'></i>
                            <span>Reviews</span>
                        </a>
                    </li>
                    <li class="nav-item ${activePageId === 'sales' ? 'active' : ''}">
                        <a href="sales.html" class="nav-link">
                            <i class='bx bx-trending-up'></i>
                            <span>Sales History</span>
                        </a>
                    </li>

                </ul>

                <div class="sidebar-user">
                    <div class="user-avatar">A</div>
                    <div class="user-info">
                        <span class="user-name">Admin User</span>
                        <span class="user-role">Store Manager</span>
                    </div>
                </div>
            </aside>
        `;
        return sidebarHTML;
    },

    injectHeader: (pageTitle) => {
        const headerHTML = `
            <header class="top-header slide-up">
                <div style="display: flex; align-items: center; gap: 16px;">
                    <button class="icon-btn" id="mobile-menu-toggle" style="display: none;">
                        <i class='bx bx-menu'></i>
                    </button>
                    <h1 class="page-title">${pageTitle}</h1>
                </div>
                
                <div class="header-actions">
                    <button class="icon-btn" onclick="window.location.href='alerts.html'">
                        <i class='bx bx-bell'></i>
                        <span class="badge">3</span>
                    </button>
                    <button class="icon-btn" onclick="window.location.href='index.html'" title="Logout">
                        <i class='bx bx-log-out'></i>
                    </button>
                </div>
            </header>
        `;
        return headerHTML;
    },

    injectChatbot: () => {
        return `
            <div class="chatbot-widget">
                <div class="chatbot-window" id="chatbot-window">
                    <div class="chatbot-header">
                        <div class="chatbot-header-icon"><i class='bx bx-bot'></i></div>
                        <div class="chatbot-header-info">
                            <h4>StockBot AI</h4>
                            <span>● Online</span>
                        </div>
                    </div>
                    <div class="chatbot-messages" id="chatbot-messages">
                        <div class="chat-msg bot">Hello! I'm your Smart Stock assistant. How can I help you today?</div>
                    </div>
                    <div class="chatbot-input">
                        <input type="text" id="chatbot-input-field" placeholder="Ask about inventory...">
                        <button id="chatbot-send-btn"><i class='bx bx-send'></i></button>
                    </div>
                </div>
                <div class="chatbot-toggle" id="chatbot-toggle">
                    <i class='bx bx-message-square-dots'></i>
                </div>
            </div>
        `;
    },

    initChatbot: () => {
        const toggleBtn = document.getElementById('chatbot-toggle');
        const chatWindow = document.getElementById('chatbot-window');
        const sendBtn = document.getElementById('chatbot-send-btn');
        const inputField = document.getElementById('chatbot-input-field');
        const messagesContainer = document.getElementById('chatbot-messages');

        if (!toggleBtn) return;

        toggleBtn.addEventListener('click', () => {
            chatWindow.classList.toggle('active');
            if (chatWindow.classList.contains('active')) {
                inputField.focus();
            }
        });

        const sendMessage = () => {
            const text = inputField.value.trim();
            if (!text) return;

            // User message
            const userMsg = document.createElement('div');
            userMsg.className = 'chat-msg user fade-in';
            userMsg.textContent = text;
            messagesContainer.appendChild(userMsg);
            
            inputField.value = '';
            messagesContainer.scrollTop = messagesContainer.scrollHeight;

            // Bot response system
            setTimeout(() => {
                const botMsg = document.createElement('div');
                botMsg.className = 'chat-msg bot fade-in';
                
                const lowerText = text.toLowerCase();
                let response = "I'm a demo bot. Try asking about 'stock', 'orders', or 'sales'.";
                
                if (lowerText.includes('stock')) response = "Your current total stock is 1245 units. You have 12 low stock alerts!";
                else if (lowerText.includes('sales') || lowerText.includes('revenue')) response = "Today's value is around ₹45,890.";
                else if (lowerText.includes('order')) response = "You have 5 pending orders. Please check your alerts inbox for tracking!";
                else if (lowerText.includes('hello') || lowerText.includes('hi')) response = "Hello! Do you need help finding a product?";

                botMsg.textContent = response;
                messagesContainer.appendChild(botMsg);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, 800);
        };

        sendBtn.addEventListener('click', sendMessage);
        inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    },

    init: (pageId, pageTitle) => {
        const container = document.getElementById('app');
        if (!container) return;

        // Wrap existing content
        const content = container.innerHTML;
        
        container.innerHTML = `
            ${AppLayout.injectSidebar(pageId)}
            <main class="main-content">
                ${AppLayout.injectHeader(pageTitle)}
                <div class="page-content slide-up delay-1">
                    ${content}
                </div>
            </main>
            ${AppLayout.injectChatbot()}
        `;

        AppLayout.initChatbot();

        // Handle Mobile Menu Toggle
        const mediaQuery = window.matchMedia('(max-width: 992px)');
        const toggleBtn = document.getElementById('mobile-menu-toggle');
        const sidebar = document.getElementById('sidebar');

        if (mediaQuery.matches) {
            toggleBtn.style.display = 'flex';
        }

        mediaQuery.addEventListener('change', (e) => {
            if (e.matches) {
                toggleBtn.style.display = 'flex';
            } else {
                toggleBtn.style.display = 'none';
                sidebar.classList.remove('active');
            }
        });

        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
};
