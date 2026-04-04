/**
 * Products Logic - Handles Table, Modals, Search
 */

document.addEventListener('DOMContentLoaded', () => {
    AppLayout.init('products', 'Inventory Products');

    // 1. Initial Products Data
    let productsData = [];

    const tableBody = document.querySelector('#product-table tbody');

    const backendUrl = 'http://localhost:3000';

    const checkBackend = async () => {
        try {
            const health = await fetch(`${backendUrl}/health`, { cache: 'no-cache' });
            if (!health.ok) throw new Error('Backend health check failed');
            return true;
        } catch (error) {
            console.error('Backend health check error:', error);
            document.body.insertAdjacentHTML('afterbegin', '<div style="background:#ffe5e5;color:#900;padding:8px;text-align:center;">Backend offline: start server with <code>npm start</code> or ensure it is running on port 3000.</div>');
            return false;
        }
    };

    const fetchProducts = async () => {
        if (!(await checkBackend())) return;
        try {
            const response = await fetch(`${backendUrl}/products`);
            if (!response.ok) throw new Error(`Products endpoint responded ${response.status}`);
            productsData = await response.json();
            renderProducts(productsData);
        } catch (error) {
            console.error('Error fetching products:', error);
            alert('Unable to load backend data. Using local fallback sample dataset.');
            productsData = [
                { id: '1', name: 'Local MacBook', category: 'Electronics', stock: 30, price: 1199.0, icon: 'bx-laptop', color: '#00f2fe' }
            ];
            renderProducts(productsData);
        }
    };

    fetchProducts();
    connectProductSocket();

    const renderProducts = (data) => {
        tableBody.innerHTML = '';
        data.forEach((prod, index) => {
            
            let statusClass = 'success';
            let statusText = 'In Stock';
            if (prod.stock <= 15 && prod.stock > 0) {
                statusClass = 'warning';
                statusText = 'Low Stock';
            } else if (prod.stock === 0) {
                statusClass = 'danger';
                statusText = 'Out of Stock';
            }

            const tr = document.createElement('tr');
            tr.style.animation = `fadeIn 0.4s ease forwards ${index * 0.05}s`;
            tr.style.opacity = '0';
            
            tr.innerHTML = `
                <td>
                    <div class="product-info-cell">
                        <div class="product-img" style="color: ${prod.color || '#4facfe'}; background: ${prod.color || '#4facfe'}22">
                            <i class='bx ${prod.icon || 'bx-box'}'></i>
                        </div>
                        <div>
                            <strong>${prod.name}</strong>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">#ID-${prod.id.toString().padStart(4, '0')}</div>
                        </div>
                    </div>
                </td>
                <td>${prod.cat || prod.category}</td>
                <td><strong>${prod.stock}</strong> units</td>
                <td>₹${prod.price.toFixed(2)}</td>
                <td><span class="status-badge ${statusClass}"><i class='bx bxs-circle'></i> ${statusText}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="action-btn sell" data-id="${prod.id}"><i class='bx bx-cart-alt'></i></button>
                        <button class="action-btn edit" data-id="${prod.id}"><i class='bx bx-edit-alt'></i></button>
                        <button class="action-btn delete" data-id="${prod.id}"><i class='bx bx-trash'></i></button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    };

    renderProducts(productsData);

    // Add event listeners for edit and delete
    tableBody.addEventListener('click', async (e) => {
        const target = e.target.closest('.action-btn');
        if (!target) return;
        const id = target.dataset.id;
        if (target.classList.contains('sell')) {
            // Sell functionality
            const quantity = prompt('Enter quantity to sell:');
            if (quantity !== null && await checkBackend()) {
                try {
                    const response = await fetch(`${backendUrl}/products/${id}/sell`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ quantity: parseInt(quantity) })
                    });
                    const data = await response.json();
                    if (response.ok) {
                        fetchProducts();
                        alert(`Successfully sold ${quantity} units!\nNew stock: ${data.product.stock}`);
                    } else {
                        alert(`Error: ${data.error}`);
                    }
                } catch (error) {
                    console.error('Error selling:', error);
                    alert('Network error while selling product.');
                }
            }
        } else if (target.classList.contains('edit')) {
            // For simplicity, prompt for new stock
            const newStock = prompt('Enter new stock level:');
            if (newStock !== null && await checkBackend()) {
                try {
                    const response = await fetch(`${backendUrl}/products/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...productsData.find(p => p.id == id), stock: parseInt(newStock) })
                    });
                    if (response.ok) {
                        fetchProducts();
                    } else {
                        alert('Error updating product.');
                    }
                } catch (error) {
                    console.error('Error updating:', error);
                    alert('Network error while updating product.');
                }
            }
        } else if (target.classList.contains('delete')) {
            if (await checkBackend() && confirm('Delete this product?')) {
                try {
                    const response = await fetch(`${backendUrl}/products/${id}`, { method: 'DELETE' });
                    if (response.ok) {
                        fetchProducts();
                    } else {
                        alert('Error deleting product.');
                    }
                } catch (error) {
                    console.error('Error deleting:', error);
                    alert('Network error while deleting product.');
                }
            }
        }
    });

    function connectProductSocket() {
        const ws = new WebSocket('ws://localhost:8080');

        ws.onopen = () => {
            console.log('Product page WebSocket connected');
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'stock_update' || data.type === 'sale') {
                    fetchProducts();
                    if (data.type === 'sale') {
                        const sale = data.data;
                        const product = productsData.find(p => p.id === sale.productId);
                        const productName = product ? product.name : `Product ${sale.productId}`;
                        alert(`Real-time update: ${sale.quantity} unit(s) sold of ${productName}. Sales page will refresh automatically.`);
                    }
                }
            } catch (error) {
                console.error('WebSocket message parse error:', error);
            }
        };

        ws.onclose = () => {
            console.log('Product page WebSocket disconnected, reconnecting...');
            setTimeout(connectProductSocket, 5000);
        };

        ws.onerror = (error) => {
            console.error('Product page WebSocket error:', error);
        };
    }

    // 2. Search & Filter Functionality
    const searchInput = document.getElementById('search-product');
    const statusFilter = document.getElementById('status-filter');

    const applyFilters = () => {
        const query = searchInput ? searchInput.value.toLowerCase().replace(/\s+/g, '') : '';
        const selectedStatus = statusFilter ? statusFilter.value.toLowerCase().replace(/\s+/g, '') : '';

        const filtered = productsData.filter(p => {
            let statusText = 'In Stock';
            if (p.stock <= 15 && p.stock > 0) statusText = 'Low Stock';
            else if (p.stock === 0) statusText = 'Out of Stock';
            
            const normalizedStatus = statusText.toLowerCase().replace(/\s+/g, '');
            const normalizedName = p.name.toLowerCase().replace(/\s+/g, '');
            const normalizedCat = p.cat.toLowerCase().replace(/\s+/g, '');

            const matchesSearch = normalizedName.includes(query) || 
                                  normalizedCat.includes(query) || 
                                  normalizedStatus.includes(query);

            const matchesStatusDropdown = selectedStatus === '' || normalizedStatus === selectedStatus;

            return matchesSearch && matchesStatusDropdown;
        });
        renderProducts(filtered);
    };

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (statusFilter) statusFilter.addEventListener('change', applyFilters);

    // 3. Modal Functionality
    const addModal = document.getElementById('add-product-modal');
    const openModalBtn = document.getElementById('add-product-btn');
    const closeBtns = document.querySelectorAll('.close-modal');
    const addForm = document.getElementById('add-product-form');

    const toggleModal = (show) => {
        if (show) {
            addModal.classList.add('active');
        } else {
            addModal.classList.remove('active');
        }
    };

    openModalBtn.addEventListener('click', () => toggleModal(true));
    closeBtns.forEach(btn => btn.addEventListener('click', () => toggleModal(false)));

    // Form Submit
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inputs = addForm.querySelectorAll('.form-control');
        
        const newProduct = {
            id: Date.now().toString(), // Simple ID generation
            name: inputs[0].value,
            category: inputs[1].options[inputs[1].selectedIndex].text,
            price: parseFloat(inputs[2].value),
            stock: parseInt(inputs[3].value),
            threshold: parseInt(inputs[4].value),
            icon: 'bx-box', // Default icon
            color: '#4facfe'
        };

        if (!(await checkBackend())) return;

        try {
            const response = await fetch(`${backendUrl}/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProduct)
            });
            if (response.ok) {
                fetchProducts(); // Refresh the list
                toggleModal(false);
                addForm.reset();
                alert(`Successfully added ${newProduct.name}!`);
            } else {
                alert('Error adding product');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Network error while adding product; please check backend.');
        }
    });
});
