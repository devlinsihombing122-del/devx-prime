// Debug version - Dashboard Functionality with fixes
class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        console.log('Dashboard initializing...');
        
        // Get current user
        this.currentUser = JSON.parse(localStorage.getItem('devx_current_user'));
        
        if (!this.currentUser) {
            console.log('No user found, redirecting to login');
            window.location.href = 'login.html';
            return;
        }

        console.log('Current user:', this.currentUser);

        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupDashboard());
        } else {
            this.setupDashboard();
        }
    }

    setupDashboard() {
        console.log('Setting up dashboard...');
        
        // Setup modals
        this.setupProductModal();
        this.setupWithdrawalModal();
        this.setupPaymentModal();
        
        // Setup order filter
        this.setupOrderFilter();
        
        // Check for URL parameters
        this.checkUrlParams();
        
        // Load initial data
        this.loadDashboardData();
    }

    // Setup product modal
    setupProductModal() {
        console.log('Setting up product modal...');
        
        const modal = document.getElementById('productModal');
        const addProductBtn = document.getElementById('addProductBtn');
        const modalCloseElements = modal.querySelectorAll('.modal-close');
        const productForm = document.getElementById('productForm');

        if (addProductBtn) {
            console.log('Add product button found');
            addProductBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Add product clicked');
                modal.classList.add('active');
            });
        } else {
            console.log('Add product button NOT found');
        }

        modalCloseElements.forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                console.log('Modal close clicked');
                modal.classList.remove('active');
                if (productForm) productForm.reset();
            });
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                console.log('Modal backdrop clicked');
                modal.classList.remove('active');
                if (productForm) productForm.reset();
            }
        });

        if (productForm) {
            console.log('Product form found');
            productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Product form submitted');
                this.handleProductSubmit(e);
            });
        } else {
            console.log('Product form NOT found');
        }
    }

    // Setup withdrawal modal
    setupWithdrawalModal() {
        console.log('Setting up withdrawal modal...');
        
        const modal = document.getElementById('withdrawalModal');
        const withdrawBtn = document.getElementById('withdrawBtn');
        const modalCloseElements = modal.querySelectorAll('.modal-close');
        const withdrawalForm = document.getElementById('withdrawalForm');

        if (withdrawBtn) {
            console.log('Withdraw button found');
            withdrawBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Withdraw button clicked');
                modal.classList.add('active');
            });
        } else {
            console.log('Withdraw button NOT found');
        }

        modalCloseElements.forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                console.log('Withdrawal modal close clicked');
                modal.classList.remove('active');
                if (withdrawalForm) withdrawalForm.reset();
            });
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                console.log('Withdrawal modal backdrop clicked');
                modal.classList.remove('active');
                if (withdrawalForm) withdrawalForm.reset();
            }
        });

        if (withdrawalForm) {
            console.log('Withdrawal form found');
            withdrawalForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Withdrawal form submitted');
                this.handleWithdrawalSubmit(e);
            });
        } else {
            console.log('Withdrawal form NOT found');
        }
    }

    // Setup payment modal
    setupPaymentModal() {
        console.log('Setting up payment modal...');
        
        const modal = document.getElementById('paymentModal');
        const modalCloseElements = modal.querySelectorAll('.modal-close');
        const confirmPaymentBtn = document.getElementById('confirmPayment');

        modalCloseElements.forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                console.log('Payment modal close clicked');
                modal.classList.remove('active');
            });
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                console.log('Payment modal backdrop clicked');
                modal.classList.remove('active');
            }
        });

        // Payment method selection
        const paymentBtns = document.querySelectorAll('.payment-btn');
        paymentBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                console.log('Payment method selected:', btn.dataset.method);
                paymentBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.showPaymentInstructions(btn.dataset.method);
            });
        });

        if (confirmPaymentBtn) {
            console.log('Confirm payment button found');
            confirmPaymentBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Confirm payment clicked');
                this.confirmPayment();
            });
        } else {
            console.log('Confirm payment button NOT found');
        }
    }

    // Setup order filter
    setupOrderFilter() {
        console.log('Setting up order filter...');
        
        const orderFilter = document.getElementById('orderFilter');
        if (orderFilter) {
            console.log('Order filter found');
            orderFilter.addEventListener('change', (e) => {
                console.log('Order filter changed:', e.target.value);
                this.filterOrders(e.target.value);
            });
        } else {
            console.log('Order filter NOT found');
        }
    }

    // Check URL parameters
    checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('order');
        
        if (orderId) {
            console.log('URL order param found:', orderId);
            this.openPaymentModal(orderId);
        }
    }

    // Load dashboard data
    loadDashboardData() {
        console.log('Loading dashboard data...');
        
        this.loadStats();
        this.loadProducts();
        this.loadOrders();
        
        if (this.currentUser.role === 'seller') {
            this.loadEarnings();
            this.loadWithdrawals();
        }
        
        if (this.currentUser.role === 'admin') {
            this.loadReports();
        }
    }

    // Load statistics
    loadStats() {
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        
        let userOrders = orders;
        let userProducts = products;
        
        if (this.currentUser.role === 'seller') {
            userProducts = products.filter(p => p.sellerId === this.currentUser.id);
            userOrders = orders.filter(o => userProducts.some(p => p.id === o.productId));
        } else if (this.currentUser.role === 'buyer') {
            userOrders = orders.filter(o => o.buyerId === this.currentUser.id);
        }
        
        const totalOrders = userOrders.length;
        const totalRevenue = userOrders
            .filter(o => o.status === 'completed')
            .reduce((sum, order) => sum + (order.amount || 0), 0);
        const activeProducts = userProducts.filter(p => p.status === 'active').length;
        
        const totalOrdersEl = document.getElementById('totalOrders');
        const totalRevenueEl = document.getElementById('totalRevenue');
        const activeProductsEl = document.getElementById('activeProducts');
        
        if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
        if (totalRevenueEl) totalRevenueEl.textContent = `$${totalRevenue.toFixed(2)}`;
        if (activeProductsEl) activeProductsEl.textContent = activeProducts;
        
        console.log('Stats loaded:', { totalOrders, totalRevenue, activeProducts });
    }

    // Load products
    loadProducts() {
        console.log('Loading products...');
        
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const productsGrid = document.getElementById('productsGrid');
        
        if (!productsGrid) {
            console.log('Products grid NOT found');
            return;
        }
        
        let userProducts = products;
        if (this.currentUser.role === 'seller') {
            userProducts = products.filter(p => p.sellerId === this.currentUser.id);
        }
        
        productsGrid.innerHTML = '';
        
        if (userProducts.length === 0) {
            productsGrid.innerHTML = '<p class="text-center">No products found</p>';
            return;
        }
        
        userProducts.forEach(product => {
            const productCard = this.createProductCard(product);
            productsGrid.appendChild(productCard);
        });
        
        console.log('Products loaded:', userProducts.length);
    }

    // Create product card
    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card glass-card';
        
        const actions = this.currentUser.role === 'seller' ? 
            `<button class="btn btn-outline" onclick="dashboardManager.editProduct('${product.id}')">Edit</button>
             <button class="btn btn-outline" onclick="dashboardManager.deleteProduct('${product.id}')">Delete</button>` :
            `<button class="btn btn-primary" onclick="dashboardManager.orderProduct('${product.id}')">Order Now</button>`;
        
        card.innerHTML = `
            <div class="product-header">
                <div>
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-price">$${product.price.toFixed(2)}</p>
                </div>
            </div>
            <p class="product-description">${product.description}</p>
            <span class="product-category">${product.category}</span>
            <div class="product-actions">
                ${actions}
            </div>
        `;
        
        return card;
    }

    // Load orders
    loadOrders(filter = 'all') {
        console.log('Loading orders with filter:', filter);
        
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const ordersList = document.getElementById('ordersList');
        
        if (!ordersList) {
            console.log('Orders list NOT found');
            return;
        }
        
        let userOrders = orders;
        if (this.currentUser.role === 'seller') {
            const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
            const sellerProducts = products.filter(p => p.sellerId === this.currentUser.id);
            userOrders = orders.filter(o => sellerProducts.some(p => p.id === o.productId));
        } else if (this.currentUser.role === 'buyer') {
            userOrders = orders.filter(o => o.buyerId === this.currentUser.id);
        }
        
        // Apply filter
        if (filter !== 'all') {
            userOrders = userOrders.filter(o => o.status === filter);
        }
        
        ordersList.innerHTML = '';
        
        if (userOrders.length === 0) {
            ordersList.innerHTML = '<p class="text-center">No orders found</p>';
            return;
        }
        
        userOrders.forEach(order => {
            const orderCard = this.createOrderCard(order);
            ordersList.appendChild(orderCard);
        });
        
        console.log('Orders loaded:', userOrders.length);
    }

    // Create order card
    createOrderCard(order) {
        const card = document.createElement('div');
        card.className = 'order-card glass-card';
        
        const statusClass = `status-${order.status}`;
        
        const actions = this.currentUser.role === 'seller' && order.status === 'pending' ? 
            `<button class="btn btn-primary" onclick="dashboardManager.updateOrderStatus('${order.id}', 'completed')">Complete</button>
             <button class="btn btn-outline" onclick="dashboardManager.updateOrderStatus('${order.id}', 'cancelled')">Cancel</button>` : 
            this.currentUser.role === 'buyer' && order.status === 'pending' ?
            `<button class="btn btn-outline" onclick="dashboardManager.updateOrderStatus('${order.id}', 'cancelled')">Cancel</button>` : '';
        
        card.innerHTML = `
            <div class="order-info">
                <div class="order-id">Order #${order.id}</div>
                <div class="order-details">
                    ${order.productName} - $${order.amount.toFixed(2)} - ${new Date(order.createdAt).toLocaleDateString()}
                </div>
                <div class="order-payment">Payment ID: ${order.paymentNo || order.id}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span class="order-status ${statusClass}">${order.status}</span>
                ${actions}
            </div>
        `;
        
        return card;
    }

    // Filter orders
    filterOrders(filter) {
        this.loadOrders(filter);
    }

    // Handle product submission
    handleProductSubmit(e) {
        console.log('Handling product submit...');
        
        const formData = new FormData(e.target);
        const imageUrl = formData.get('image') || `https://picsum.photos/seed/${Date.now()}/300/200.jpg`;
        
        const newProduct = {
            id: 'product_' + Date.now(),
            name: formData.get('name'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price')),
            category: formData.get('category'),
            image: imageUrl,
            sellerId: this.currentUser.id,
            sellerName: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
            status: 'active',
            verified: this.currentUser.verified || false,
            createdAt: new Date().toISOString()
        };

        console.log('New product:', newProduct);

        // Get existing products
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        products.push(newProduct);
        localStorage.setItem('devx_products', JSON.stringify(products));

        // Close modal and reload
        document.getElementById('productModal').classList.remove('active');
        e.target.reset();
        
        if (typeof authSystem !== 'undefined') {
            authSystem.showNotification('Product added successfully', 'success');
        } else {
            alert('Product added successfully');
        }
        
        this.loadProducts();
    }

    // Placeholder methods for other functionality
    handleWithdrawalSubmit(e) {
        console.log('Withdrawal submit - not implemented yet');
        alert('Withdrawal functionality coming soon!');
    }

    loadEarnings() {
        console.log('Loading earnings - not implemented yet');
    }

    loadWithdrawals() {
        console.log('Loading withdrawals - not implemented yet');
    }

    openPaymentModal(productId) {
        console.log('Opening payment modal for product:', productId);
        alert('Payment functionality coming soon!');
    }

    showPaymentInstructions(method) {
        console.log('Show payment instructions for:', method);
    }

    confirmPayment() {
        console.log('Confirm payment - not implemented yet');
    }

    loadReports() {
        console.log('Loading reports - not implemented yet');
    }

    editProduct(productId) {
        console.log('Edit product:', productId);
        alert('Edit functionality coming soon!');
    }

    deleteProduct(productId) {
        console.log('Delete product:', productId);
        if (confirm('Are you sure you want to delete this product?')) {
            const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
            const updatedProducts = products.filter(p => p.id !== productId);
            localStorage.setItem('devx_products', JSON.stringify(updatedProducts));
            
            if (typeof authSystem !== 'undefined') {
                authSystem.showNotification('Product deleted successfully', 'success');
            } else {
                alert('Product deleted successfully');
            }
            
            this.loadProducts();
        }
    }

    orderProduct(productId) {
        console.log('Order product:', productId);
        alert('Order functionality coming soon!');
    }

    updateOrderStatus(orderId, newStatus) {
        console.log('Update order status:', orderId, newStatus);
        
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const orderIndex = orders.findIndex(o => o.id === orderId);
        
        if (orderIndex !== -1) {
            orders[orderIndex].status = newStatus;
            localStorage.setItem('devx_orders', JSON.stringify(orders));
            
            if (typeof authSystem !== 'undefined') {
                authSystem.showNotification(`Order ${newStatus} successfully`, 'success');
            } else {
                alert(`Order ${newStatus} successfully`);
            }
            
            this.loadOrders();
            this.loadStats();
        }
    }
}

// Initialize dashboard manager
console.log('Loading dashboard manager...');
const dashboardManager = new DashboardManager();
