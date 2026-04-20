// Dashboard Functionality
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

    // Setup order filter
    setupOrderFilter() {
        const orderFilter = document.getElementById('orderFilter');
        if (orderFilter) {
            orderFilter.addEventListener('change', (e) => {
                this.filterOrders(e.target.value);
            });
        }
    }

    // Handle product submission
    handleProductSubmit(e) {
        e.preventDefault();
        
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

        // Get existing products
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        products.push(newProduct);
        localStorage.setItem('devx_products', JSON.stringify(products));

        // Close modal and reload
        document.getElementById('productModal').classList.remove('active');
        e.target.reset();
        
        authSystem.showNotification('Product added successfully', 'success');
        this.loadProducts();
    }

    // Setup withdrawal modal
    setupWithdrawalModal() {
        const modal = document.getElementById('withdrawalModal');
        const withdrawBtn = document.getElementById('withdrawBtn');
        const modalClose = modal.querySelector('.modal-close');
        const withdrawalForm = document.getElementById('withdrawalForm');

        if (withdrawBtn) {
            withdrawBtn.addEventListener('click', () => {
                modal.classList.add('active');
            });
        }

        if (modalClose) {
            modalClose.addEventListener('click', () => {
                modal.classList.remove('active');
                withdrawalForm.reset();
            });
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                withdrawalForm.reset();
            }
        });

        if (withdrawalForm) {
            withdrawalForm.addEventListener('submit', (e) => this.handleWithdrawalSubmit(e));
        }
    }

    // Setup payment modal
    setupPaymentModal() {
        const modal = document.getElementById('paymentModal');
        const modalClose = modal.querySelector('.modal-close');
        const confirmPaymentBtn = document.getElementById('confirmPayment');

        if (modalClose) {
            modalClose.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });

        // Payment method selection
        const paymentBtns = document.querySelectorAll('.payment-btn');
        paymentBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                paymentBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.showPaymentInstructions(btn.dataset.method);
            });
        });

        if (confirmPaymentBtn) {
            confirmPaymentBtn.addEventListener('click', () => this.confirmPayment());
        }
    }

    // Check URL parameters
    checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('order');
        
        if (orderId) {
            this.openPaymentModal(orderId);
        }
    }

    // Load dashboard data
    loadDashboardData() {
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
        
        // Update DOM
        const totalOrdersEl = document.getElementById('totalOrders');
        const totalRevenueEl = document.getElementById('totalRevenue');
        const activeProductsEl = document.getElementById('activeProducts');
        
        if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
        if (totalRevenueEl) totalRevenueEl.textContent = `$${totalRevenue.toFixed(2)}`;
        if (activeProductsEl) activeProductsEl.textContent = activeProducts;
    }

    // Load products
    loadProducts() {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const productsGrid = document.getElementById('productsGrid');
        
        if (!productsGrid) return;
        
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
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const ordersList = document.getElementById('ordersList');
        
        if (!ordersList) return;
        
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
                <div class="order-payment">Payment ID: ${order.paymentNo}</div>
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

    // Edit product
    editProduct(productId) {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            authSystem.showNotification('Product not found', 'error');
            return;
        }
        
        // Fill modal with product data
        const modal = document.getElementById('productModal');
        const form = document.getElementById('productForm');
        
        form.name.value = product.name;
        form.description.value = product.description;
        form.price.value = product.price;
        form.category.value = product.category;
        
        // Change form to edit mode
        form.dataset.editId = productId;
        modal.querySelector('.modal-header h2').textContent = 'Edit Product';
        
        modal.classList.add('active');
        
        // Update form handler
        form.onsubmit = (e) => this.handleProductEdit(e, productId);
    }

    // Handle product edit
    handleProductEdit(e, productId) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const productIndex = products.findIndex(p => p.id === productId);
        
        if (productIndex === -1) {
            authSystem.showNotification('Product not found', 'error');
            return;
        }
        
        // Update product
        products[productIndex] = {
            ...products[productIndex],
            name: formData.get('name'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price')),
            category: formData.get('category')
        };
        
        localStorage.setItem('devx_products', JSON.stringify(products));
        
        // Reset form and close modal
        const modal = document.getElementById('productModal');
        const form = document.getElementById('productForm');
        
        form.reset();
        delete form.dataset.editId;
        modal.querySelector('.modal-header h2').textContent = 'Add Product';
        modal.classList.remove('active');
        
        // Reset form handler
        form.onsubmit = (e) => this.handleProductSubmit(e);
        
        authSystem.showNotification('Product updated successfully', 'success');
        this.loadProducts();
    }

    // Delete product
    deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
            const updatedProducts = products.filter(p => p.id !== productId);
            
            localStorage.setItem('devx_products', JSON.stringify(updatedProducts));
            
            authSystem.showNotification('Product deleted successfully', 'success');
            this.loadProducts();
        }
    }

    // Order product
    orderProduct(productId) {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            authSystem.showNotification('Product not found', 'error');
            return;
        }
        
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const newOrder = {
            id: 'order_' + Date.now(),
            productId: productId,
            productName: product.name,
            buyerId: this.currentUser.id,
            sellerId: product.sellerId,
            amount: product.price,
            status: 'pending',
            paymentNo: 'PAY' + Date.now(),
            createdAt: new Date().toISOString()
        };
        
        orders.push(newOrder);
        localStorage.setItem('devx_orders', JSON.stringify(orders));
        
        authSystem.showNotification('Order placed successfully! Payment ID: ' + newOrder.paymentNo, 'success');
        this.loadOrders();
        this.loadStats();
    }

    // Update order status
    updateOrderStatus(orderId, newStatus) {
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const orderIndex = orders.findIndex(o => o.id === orderId);
        
        if (orderIndex === -1) {
            authSystem.showNotification('Order not found', 'error');
            return;
        }
        
        orders[orderIndex].status = newStatus;
        localStorage.setItem('devx_orders', JSON.stringify(orders));
        
        authSystem.showNotification(`Order ${newStatus} successfully`, 'success');
        this.loadOrders();
        this.loadStats();
    }

    // Export data (for admin)
    exportData() {
        if (this.currentUser.role !== 'admin') {
            authSystem.showNotification('Access denied', 'error');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        
        const data = {
            users,
            products,
            orders,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `devx_prime_export_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        authSystem.showNotification('Data exported successfully', 'success');
    }

    // Generate report
    generateReport() {
        if (this.currentUser.role !== 'admin') {
            authSystem.showNotification('Access denied', 'error');
            return;
        }
        
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        
        const totalRevenue = orders
            .filter(o => o.status === 'completed')
            .reduce((sum, order) => sum + (order.amount || 0), 0);
        
        const totalOrders = orders.length;
        const totalProducts = products.length;
        const totalUsers = users.length;
        
        const report = `
DevX Prime - System Report
Generated: ${new Date().toLocaleString()}

=== SUMMARY ===
Total Users: ${totalUsers}
Total Products: ${totalProducts}
Total Orders: ${totalOrders}
Total Revenue: $${totalRevenue.toFixed(2)}

=== USERS BY ROLE ===
Admin: ${users.filter(u => u.role === 'admin').length}
Seller: ${users.filter(u => u.role === 'seller').length}
Buyer: ${users.filter(u => u.role === 'buyer').length}
Pending: ${users.filter(u => u.status === 'pending').length}

=== ORDERS BY STATUS ===
Pending: ${orders.filter(o => o.status === 'pending').length}
Completed: ${orders.filter(o => o.status === 'completed').length}
Cancelled: ${orders.filter(o => o.status === 'cancelled').length}
        `;
        
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `devx_prime_report_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        authSystem.showNotification('Report generated successfully', 'success');
    }

    // Handle withdrawal submission
    handleWithdrawalSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const amount = parseFloat(formData.get('amount'));
        
        // Check minimum withdrawal
        const settings = db.getSettings();
        if (amount < settings.minWithdrawal) {
            authSystem.showNotification(`Minimum withdrawal is $${settings.minWithdrawal}`, 'error');
            return;
        }
        
        // Check seller earnings
        const earnings = db.getSellerEarnings(this.currentUser.id);
        if (amount > earnings.netEarnings) {
            authSystem.showNotification('Insufficient earnings', 'error');
            return;
        }
        
        const withdrawal = db.createWithdrawalRequest(
            this.currentUser.id,
            amount,
            formData.get('paymentMethod'),
            formData.get('paymentDetails')
        );
        
        document.getElementById('withdrawalModal').classList.remove('active');
        e.target.reset();
        
        authSystem.showNotification('Withdrawal request submitted', 'success');
        this.loadWithdrawals();
    }

    // Load earnings
    loadEarnings() {
        const earnings = db.getSellerEarnings(this.currentUser.id);
        
        const totalRevenueEl = document.getElementById('totalRevenue');
        const totalCommissionEl = document.getElementById('totalCommission');
        const netEarningsEl = document.getElementById('netEarnings');
        
        if (totalRevenueEl) totalRevenueEl.textContent = Utils.formatCurrency(earnings.totalRevenue);
        if (totalCommissionEl) totalCommissionEl.textContent = Utils.formatCurrency(earnings.totalCommission);
        if (netEarningsEl) netEarningsEl.textContent = Utils.formatCurrency(earnings.netEarnings);
    }

    // Load withdrawals
    loadWithdrawals() {
        const withdrawals = db.getWithdrawalRequests(this.currentUser.id);
        const withdrawalsList = document.getElementById('withdrawalsList');
        
        if (!withdrawalsList) return;
        
        if (withdrawals.length === 0) {
            withdrawalsList.innerHTML = '<p class="text-center">No withdrawal requests found</p>';
            return;
        }
        
        withdrawalsList.innerHTML = '<h3>Withdrawal History</h3>';
        withdrawals.forEach(withdrawal => {
            const withdrawalCard = this.createWithdrawalCard(withdrawal);
            withdrawalsList.appendChild(withdrawalCard);
        });
    }

    // Create withdrawal card
    createWithdrawalCard(withdrawal) {
        const card = document.createElement('div');
        card.className = 'withdrawal-card glass-card';
        
        card.innerHTML = `
            <div class="withdrawal-info">
                <span class="withdrawal-amount">${Utils.formatCurrency(withdrawal.amount)}</span>
                <span class="withdrawal-status status-${withdrawal.status}">${withdrawal.status}</span>
            </div>
            <div class="withdrawal-meta">
                <small>${withdrawal.paymentMethod} - ${Utils.formatDate(withdrawal.createdAt)}</small>
            </div>
        `;
        
        return card;
    }

    // Open payment modal
    openPaymentModal(productId) {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            authSystem.showNotification('Product not found', 'error');
            return;
        }
        
        const modal = document.getElementById('paymentModal');
        const paymentId = 'PAY' + Date.now();
        
        document.getElementById('paymentProductName').textContent = product.name;
        document.getElementById('paymentPrice').textContent = Utils.formatCurrency(product.price);
        document.getElementById('paymentId').textContent = paymentId;
        
        modal.classList.add('active');
        
        // Store payment data
        modal.dataset.productId = productId;
        modal.dataset.paymentId = paymentId;
        modal.dataset.amount = product.price;
    }

    // Show payment instructions
    showPaymentInstructions(method) {
        const instructions = document.getElementById('paymentInstructions');
        const paymentText = document.getElementById('paymentText');
        
        const instructionsText = {
            qris: 'Scan QR code using your banking app or e-wallet that supports QRIS.',
            dana: 'Open your DANA app and scan QR code or transfer to the virtual account number.',
            gopay: 'Open GoJek app, go to GoPay, and scan QR code or transfer to virtual account.',
            ovo: 'Open your OVO app and transfer to the virtual account number shown.',
            bank_transfer: 'Transfer to our bank account: BCA - 1234567890 - PT DevX Prime'
        };
        
        paymentText.textContent = instructionsText[method];
        instructions.style.display = 'block';
    }

    // Confirm payment
    confirmPayment() {
        const modal = document.getElementById('paymentModal');
        const selectedMethod = document.querySelector('.payment-btn.selected');
        
        if (!selectedMethod) {
            authSystem.showNotification('Please select a payment method', 'error');
            return;
        }
        
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const newOrder = {
            id: modal.dataset.paymentId,
            productId: modal.dataset.productId,
            productName: document.getElementById('paymentProductName').textContent,
            buyerId: this.currentUser.id,
            amount: parseFloat(modal.dataset.amount),
            status: 'pending',
            paymentMethod: selectedMethod.dataset.method,
            createdAt: new Date().toISOString()
        };
        
        orders.push(newOrder);
        localStorage.setItem('devx_orders', JSON.stringify(orders));
        
        modal.classList.remove('active');
        
        authSystem.showNotification('Order placed successfully! Please complete the payment.', 'success');
        this.loadOrders();
        this.loadStats();
    }

    // Load reports (admin only)
    loadReports() {
        const reports = db.getReports();
        const reportsList = document.getElementById('reportsList');
        
        if (!reportsList) return;
        
        if (reports.length === 0) {
            reportsList.innerHTML = '<p class="text-center">No reports found</p>';
            return;
        }
        
        reportsList.innerHTML = '';
        reports.forEach(report => {
            const reportCard = this.createReportCard(report);
            reportsList.appendChild(reportCard);
        });
    }

    // Create report card
    createReportCard(report) {
        const card = document.createElement('div');
        card.className = 'report-card glass-card';
        
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const reporter = users.find(u => u.id === report.reporterId);
        const reported = users.find(u => u.id === report.reportedUserId);
        
        card.innerHTML = `
            <div class="report-info">
                <h3>Report against ${reported ? reported.firstName + ' ' + reported.lastName : 'Unknown User'}</h3>
                <p><strong>Reason:</strong> ${report.reason}</p>
                <div class="report-meta">
                    <span>By: ${reporter ? reporter.firstName : 'Unknown'}</span>
                    <span>${Utils.formatDate(report.createdAt)}</span>
                </div>
            </div>
            <div class="report-actions">
                <span class="report-status status-${report.status}">${report.status}</span>
                <button class="btn btn-primary" onclick="dashboardManager.resolveReport('${report.id}', 'approved')">Resolve</button>
                <button class="btn btn-outline" onclick="dashboardManager.resolveReport('${report.id}', 'rejected')">Dismiss</button>
            </div>
        `;
        
        return card;
    }

    // Resolve report
    resolveReport(reportId, action) {
        db.updateReportStatus(reportId, 'resolved', action);
        authSystem.showNotification(`Report ${action} successfully`, 'success');
        this.loadReports();
    }
}

// Initialize dashboard manager
const dashboardManager = new DashboardManager();
