// Dashboard Functionality - FIXED VERSION
class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        console.log('Dashboard initializing...');
        
        // Get current user
        const currentUserStr = localStorage.getItem('devx_current_user');
        
        if (!currentUserStr) {
            console.log('No user found, redirecting to login');
            window.location.href = 'login.html';
            return;
        }

        try {
            this.currentUser = JSON.parse(currentUserStr);
            
            // Additional validation
            if (!this.currentUser || !this.currentUser.id || !this.currentUser.email) {
                console.log('Invalid user data, redirecting to login');
                localStorage.removeItem('devx_current_user');
                window.location.href = 'login.html';
                return;
            }

            console.log('Current user:', this.currentUser);

            // Initialize dashboard after DOM is ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    console.log('DOM loaded, setting up dashboard');
                    this.setupDashboard();
                });
            } else {
                console.log('DOM already loaded, setting up dashboard');
                this.setupDashboard();
            }
        } catch (error) {
            console.log('Error parsing user data, redirecting to login');
            localStorage.removeItem('devx_current_user');
            window.location.href = 'login.html';
            return;
        }
    }

    setupDashboard() {
        console.log('Setting up dashboard for role:', this.currentUser.role);
        
        // Show/hide role-specific elements first
        this.setupRoleElements();
        
        // Setup logout button
        this.setupLogout();
        
        // Setup menu navigation
        this.setupMenuNavigation();
        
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
        
        // Show overview section by default
        this.switchSection('overview');
    }

    // Setup logout button
    setupLogout() {
        console.log('Setting up logout button...');
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            console.log('Logout button found, adding event listener');
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Logout button clicked');
                this.handleLogout();
            });
        } else {
            console.log('Logout button NOT found');
        }
    }

    // Handle logout
    handleLogout() {
        console.log('Handling logout...');
        
        // Clear current user session
        localStorage.removeItem('devx_current_user');
        
        // Show notification
        this.showNotification('Logged out successfully', 'success');
        
        // Redirect to login
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }

    // Setup menu navigation
    setupMenuNavigation() {
        console.log('Setting up menu navigation...');
        
        const menuItems = document.querySelectorAll('.menu-item');
        
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                
                const section = item.dataset.section;
                console.log('Menu clicked:', section);
                
                if (section) {
                    this.switchSection(section);
                }
            });
        });
    }

    // Switch dashboard section
    switchSection(sectionId) {
        console.log('Switching to section:', sectionId);
        
        // Hide all sections
        const sections = document.querySelectorAll('.dashboard-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from all menu items
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.classList.remove('active');
        });
        
        // Show selected section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Add active class to clicked menu item
        const targetMenuItem = document.querySelector(`[data-section="${sectionId}"]`);
        if (targetMenuItem) {
            targetMenuItem.classList.add('active');
        }
        
        // Load section-specific data
        this.loadSectionData(sectionId);
    }

    // Load data for specific section
    loadSectionData(sectionId) {
        console.log('Loading data for section:', sectionId);
        
        switch(sectionId) {
            case 'overview':
                this.loadStats();
                break;
            case 'products':
                this.loadProducts();
                break;
            case 'orders':
                this.loadOrders();
                break;
            case 'profile':
                this.loadProfile();
                break;
            case 'users':
                this.loadUsers();
                break;
            case 'approvals':
                this.loadSellerApprovals();
                break;
            case 'earnings':
                this.loadEarnings();
                break;
            case 'reports':
                this.loadReports();
                break;
        }
    }

    setupRoleElements() {
        console.log('Setting up role elements for:', this.currentUser.role);
        
        // Hide all role-specific elements first
        document.querySelectorAll('.seller-only, .admin-only, .seller-menu, .admin-menu').forEach(el => {
            el.style.display = 'none';
        });
        
        // Show elements based on role
        if (this.currentUser.role === 'seller') {
            console.log('Showing seller elements');
            document.querySelectorAll('.seller-only, .seller-menu').forEach(el => {
                el.style.display = 'block';
            });
        }
        
        if (this.currentUser.role === 'admin') {
            console.log('Showing admin elements');
            document.querySelectorAll('.admin-only, .admin-menu').forEach(el => {
                el.style.display = 'block';
            });
        }
    }

    // Setup product modal
    setupProductModal() {
        console.log('Setting up product modal...');
        
        const modal = document.getElementById('productModal');
        const addProductBtn = document.getElementById('addProductBtn');
        const modalCloseElements = modal.querySelectorAll('.modal-close');
        const productForm = document.getElementById('productForm');

        console.log('Product modal elements:', { modal: !!modal, addProductBtn: !!addProductBtn, form: !!productForm });

        if (addProductBtn) {
            addProductBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Add product button clicked');
                modal.classList.add('active');
            });
        } else {
            console.log('Add product button NOT found');
        }

        modalCloseElements.forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Product modal close clicked');
                modal.classList.remove('active');
                if (productForm) productForm.reset();
            });
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                console.log('Product modal backdrop clicked');
                modal.classList.remove('active');
                if (productForm) productForm.reset();
            }
        });

        if (productForm) {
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

        console.log('Withdrawal modal elements:', { modal: !!modal, withdrawBtn: !!withdrawBtn, form: !!withdrawalForm });

        if (withdrawBtn) {
            withdrawBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Withdraw button clicked');
                modal.classList.add('active');
            });
        } else {
            console.log('Withdraw button NOT found');
        }

        modalCloseElements.forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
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

        console.log('Payment modal elements:', { modal: !!modal, confirmBtn: !!confirmPaymentBtn });

        modalCloseElements.forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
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
        console.log('Payment buttons found:', paymentBtns.length);
        
        paymentBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                console.log('Payment method selected:', btn.dataset.method);
                paymentBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.showPaymentInstructions(btn.dataset.method);
            });
        });

        if (confirmPaymentBtn) {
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
                console.log('Order filter changed to:', e.target.value);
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
        this.loadProfile();
        
        if (this.currentUser.role === 'seller') {
            this.loadEarnings();
            this.loadWithdrawals();
        }
        
        if (this.currentUser.role === 'admin') {
            this.loadReports();
            this.loadSellerApprovals();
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
        
        const imageUrl = product.image || `https://picsum.photos/seed/${product.id}/300/200.jpg`;
        
        const actions = this.currentUser.role === 'seller' ? 
            `<button class="btn btn-outline" onclick="dashboardManager.editProduct('${product.id}')">Edit</button>
             <button class="btn btn-outline" onclick="dashboardManager.deleteProduct('${product.id}')">Delete</button>` :
            `<button class="btn btn-primary" onclick="dashboardManager.orderProduct('${product.id}')">Order Now</button>`;
        
        card.innerHTML = `
            <div class="product-image">
                <img src="${imageUrl}" alt="${product.name}" onerror="this.src='https://picsum.photos/seed/default/300/200.jpg'">
            </div>
            <div class="product-content">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-meta">
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                    <span class="product-category">${product.category}</span>
                </div>
                <div class="product-seller">
                    <small>by ${product.sellerName}</small>
                    <span class="verification-badge ${product.verified ? 'verified' : ''}">${product.verified ? '✓ Verified' : 'Pending'}</span>
                </div>
                <div class="product-actions">
                    ${actions}
                </div>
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
        
        this.showNotification('Product added successfully', 'success');
        this.loadProducts();
    }

    // Edit product
    editProduct(productId) {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            this.showNotification('Product not found', 'error');
            return;
        }
        
        // Fill modal with product data
        const modal = document.getElementById('productModal');
        const form = document.getElementById('productForm');
        
        form.name.value = product.name;
        form.description.value = product.description;
        form.price.value = product.price;
        form.category.value = product.category;
        form.image.value = product.image || '';
        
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
            this.showNotification('Product not found', 'error');
            return;
        }
        
        // Update product
        products[productIndex] = {
            ...products[productIndex],
            name: formData.get('name'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price')),
            category: formData.get('category'),
            image: formData.get('image') || products[productIndex].image
        };
        
        localStorage.setItem('devx_products', JSON.stringify(products));
        
        // Reset form and close modal
        e.target.reset();
        delete e.target.dataset.editId;
        document.getElementById('productModal').classList.remove('active');
        
        // Reset form handler
        e.target.onsubmit = (e) => this.handleProductSubmit(e);
        
        this.showNotification('Product updated successfully', 'success');
        this.loadProducts();
    }

    // Delete product
    deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }
        
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const updatedProducts = products.filter(p => p.id !== productId);
        
        localStorage.setItem('devx_products', JSON.stringify(updatedProducts));
        
        this.showNotification('Product deleted successfully', 'success');
        this.loadProducts();
    }

    // Order product
    orderProduct(productId) {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            this.showNotification('Product not found', 'error');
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
        
        this.showNotification('Order placed successfully! Payment ID: ' + newOrder.paymentNo, 'success');
        this.loadOrders();
        this.loadStats();
    }

    // Update order status
    updateOrderStatus(orderId, newStatus) {
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const orderIndex = orders.findIndex(o => o.id === orderId);
        
        if (orderIndex === -1) {
            this.showNotification('Order not found', 'error');
            return;
        }
        
        orders[orderIndex].status = newStatus;
        localStorage.setItem('devx_orders', JSON.stringify(orders));
        
        this.showNotification(`Order ${newStatus} successfully`, 'success');
        this.loadOrders();
        this.loadStats();
    }

    // Show notification (fallback if authSystem not available)
    showNotification(message, type = 'info') {
        if (typeof authSystem !== 'undefined' && authSystem.showNotification) {
            authSystem.showNotification(message, type);
        } else {
            alert(message);
        }
    }

    // Load users (admin only)
    loadUsers() {
        console.log('Loading users...');
        
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const usersList = document.getElementById('usersList');
        
        if (!usersList) {
            console.log('Users list NOT found');
            return;
        }
        
        if (users.length === 0) {
            usersList.innerHTML = '<p class="text-center">No users found</p>';
            return;
        }
        
        usersList.innerHTML = '';
        users.forEach(user => {
            const userCard = this.createUserCard(user);
            usersList.appendChild(userCard);
        });
        
        console.log('Users loaded:', users.length);
    }

    // Create user card
    createUserCard(user) {
        const card = document.createElement('div');
        card.className = 'user-card glass-card';
        
        const statusClass = `status-${user.status}`;
        
        const actions = user.status === 'pending' ? 
            `<button class="btn btn-primary" onclick="dashboardManager.approveUser('${user.id}')">Approve</button>
             <button class="btn btn-outline" onclick="dashboardManager.rejectUser('${user.id}')">Reject</button>` :
            user.role !== 'admin' ?
            `<button class="btn btn-outline" onclick="dashboardManager.deleteUser('${user.id}')">Delete</button>` : '';
        
        card.innerHTML = `
            <div class="user-info">
                <div class="user-name">${user.firstName} ${user.lastName}</div>
                <div class="user-details">
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Role:</strong> ${user.role}</p>
                    <p><strong>Joined:</strong> ${new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span class="user-status ${statusClass}">${user.status}</span>
                ${actions}
            </div>
        `;
        
        return card;
    }

    // Approve user
    approveUser(userId) {
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            users[userIndex].status = 'approved';
            users[userIndex].approvedAt = new Date().toISOString();
            localStorage.setItem('devx_users', JSON.stringify(users));
            
            this.showNotification('User approved successfully', 'success');
            this.loadUsers();
        }
    }

    // Reject user
    rejectUser(userId) {
        const reason = prompt('Please provide a reason for rejection:');
        if (!reason) return;
        
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            users[userIndex].status = 'rejected';
            users[userIndex].rejectedAt = new Date().toISOString();
            users[userIndex].rejectionReason = reason;
            localStorage.setItem('devx_users', JSON.stringify(users));
            
            this.showNotification('User rejected', 'success');
            this.loadUsers();
        }
    }

    // Delete user
    deleteUser(userId) {
        if (!confirm('Are you sure you want to delete this user?')) {
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const updatedUsers = users.filter(u => u.id !== userId);
        
        localStorage.setItem('devx_users', JSON.stringify(updatedUsers));
        
        this.showNotification('User deleted successfully', 'success');
        this.loadUsers();
    }

    // Placeholder methods for other functionality
    handleWithdrawalSubmit(e) {
        console.log('Withdrawal submit');
        this.showNotification('Withdrawal functionality coming soon!', 'info');
    }

    loadEarnings() {
        console.log('Loading earnings...');
        this.showNotification('Earnings dashboard coming soon!', 'info');
    }

    loadWithdrawals() {
        console.log('Loading withdrawals...');
        this.showNotification('Withdrawal history coming soon!', 'info');
    }

    openPaymentModal(productId) {
        console.log('Opening payment modal for product:', productId);
        this.showNotification('Payment system coming soon!', 'info');
    }

    showPaymentInstructions(method) {
        console.log('Show payment instructions for:', method);
    }

    confirmPayment() {
        console.log('Confirm payment');
        this.showNotification('Payment confirmation coming soon!', 'info');
    }

    loadReports() {
        console.log('Loading reports...');
        this.showNotification('Reports system coming soon!', 'info');
    }

    // Export data (for admin)
    exportData() {
        if (this.currentUser.role !== 'admin') {
            this.showNotification('Access denied', 'error');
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
        
        this.showNotification('Data exported successfully', 'success');
    }

    // Generate report
    generateReport() {
        if (this.currentUser.role !== 'admin') {
            this.showNotification('Access denied', 'error');
            return;
        }
        
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        
        const totalRevenue = orders
            .filter(o => o.status === 'completed')
            .reduce((sum, order) => sum + (order.amount || 0), 0);
        
        const report = `
DevX Prime - System Report
Generated: ${new Date().toLocaleString()}

=== SUMMARY ===
Total Users: ${users.length}
Total Products: ${products.length}
Total Orders: ${orders.length}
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
        
        this.showNotification('Report generated successfully', 'success');
    }

    // Load seller approvals (admin only)
    loadSellerApprovals() {
        console.log('Loading seller approvals...');
        
        const approvalFilter = document.getElementById('approvalFilter');
        const approvalsList = document.getElementById('approvalsList');
        
        if (!approvalsList) {
            console.log('Approvals list NOT found');
            return;
        }
        
        let filter = 'pending';
        if (approvalFilter) {
            filter = approvalFilter.value;
            approvalFilter.addEventListener('change', (e) => {
                this.loadSellerApprovals();
            });
        }
        
        const requests = db.getSellerRequests(filter);
        
        if (requests.length === 0) {
            approvalsList.innerHTML = '<p class="text-center">No seller applications found</p>';
            return;
        }
        
        approvalsList.innerHTML = '';
        requests.forEach(request => {
            const approvalCard = this.createApprovalCard(request);
            approvalsList.appendChild(approvalCard);
        });
        
        console.log('Seller approvals loaded:', requests.length);
    }

    // Create approval card
    createApprovalCard(request) {
        const card = document.createElement('div');
        card.className = 'approval-card glass-card';
        
        const statusClass = `status-${request.status}`;
        
        let actions = '';
        if (request.status === 'pending') {
            actions = `
                <button class="btn btn-primary" onclick="dashboardManager.approveSeller('${request.id}')">Approve</button>
                <button class="btn btn-outline" onclick="dashboardManager.rejectSeller('${request.id}')">Reject</button>
            `;
        } else if (request.status === 'approved' && request.credentials) {
            actions = `
                <div class="credentials-display">
                    <h4>Credentials Generated</h4>
                    <pre>${request.credentials.instructions}</pre>
                </div>
            `;
        } else if (request.status === 'rejected') {
            actions = `
                <div class="rejection-reason">
                    <h4>Rejection Reason</h4>
                    <p>${request.rejectionReason || 'No reason provided'}</p>
                </div>
            `;
        }
        
        card.innerHTML = `
            <div class="approval-header">
                <div>
                    <h3>${request.name}</h3>
                    <p><strong>Business:</strong> ${request.businessName}</p>
                    <p><strong>Applied:</strong> ${new Date(request.createdAt).toLocaleDateString()}</p>
                </div>
                <span class="approval-status ${statusClass}">${request.status}</span>
            </div>
            <div class="approval-content">
                <div class="approval-section">
                    <h4>Contact Information</h4>
                    <p><strong>Email:</strong> ${request.email}</p>
                    <p><strong>Phone:</strong> ${request.phone || 'Not provided'}</p>
                </div>
                <div class="approval-section">
                    <h4>Business Details</h4>
                    <p><strong>Type:</strong> ${request.businessType || 'Not specified'}</p>
                    <p><strong>Description:</strong> ${request.businessDescription || 'No description'}</p>
                </div>
            </div>
            <div class="approval-actions">
                ${actions}
            </div>
        `;
        
        return card;
    }

    // Approve seller request
    approveSeller(requestId) {
        if (!confirm('Are you sure you want to approve this seller application? This will create a seller account with secure credentials.')) {
            return;
        }
        
        try {
            const result = db.approveSellerRequest(requestId, this.currentUser.id);
            
            if (result) {
                this.showNotification('Seller approved successfully!', 'success');
                
                // Show credentials in a modal
                this.showCredentialsModal(result.credentials);
                
                // Reload approvals
                this.loadSellerApprovals();
            } else {
                this.showNotification('Failed to approve seller', 'error');
            }
        } catch (error) {
            console.error('Approval error:', error);
            this.showNotification('Error approving seller', 'error');
        }
    }

    // Reject seller request
    rejectSeller(requestId) {
        const reason = prompt('Please provide a reason for rejection:');
        if (!reason) return;
        
        try {
            const success = db.rejectSellerRequest(requestId, this.currentUser.id, reason);
            
            if (success) {
                this.showNotification('Seller application rejected', 'success');
                this.loadSellerApprovals();
            } else {
                this.showNotification('Failed to reject seller', 'error');
            }
        } catch (error) {
            console.error('Rejection error:', error);
            this.showNotification('Error rejecting seller', 'error');
        }
    }

    // Show credentials modal
    showCredentialsModal(credentials) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content glass-card">
                <div class="modal-header">
                    <h2>Seller Credentials Generated</h2>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="credentials-display">
                        <h4>Login Credentials</h4>
                        <pre>${credentials.instructions}</pre>
                        <p><strong>Important:</strong> Send these credentials to the seller immediately. They should change their password after first login.</p>
                    </div>
                    <div class="contact-info">
                        <h4>Contact Seller</h4>
                        <p><strong>Email:</strong> ${credentials.originalEmail}</p>
                        <p><strong>Phone:</strong> Check application details</p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.closest('.modal').remove()">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Handle modal close
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Load profile data
    loadProfile() {
        console.log('Loading profile data...');
        
        const firstNameEl = document.getElementById('profileFirstName');
        const lastNameEl = document.getElementById('profileLastName');
        const roleEl = document.getElementById('profileRole');
        
        if (firstNameEl) firstNameEl.value = this.currentUser.firstName;
        if (lastNameEl) lastNameEl.value = this.currentUser.lastName;
        if (roleEl) roleEl.value = this.currentUser.role;
        
        // Show seller-only elements
        if (this.currentUser.role === 'seller') {
            document.querySelectorAll('.seller-only').forEach(el => {
                el.style.display = 'block';
            });
        }
    }

    // Change password
    changePassword() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showNotification('Please fill all password fields', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            this.showNotification('Password must be at least 6 characters', 'error');
            return;
        }
        
        // Verify current password
        const hashedCurrent = this.hashPassword(currentPassword);
        if (hashedCurrent !== this.currentUser.password) {
            this.showNotification('Current password is incorrect', 'error');
            return;
        }
        
        // Update password
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            const hashedNew = this.hashPassword(newPassword);
            users[userIndex].password = hashedNew;
            users[userIndex].passwordChangedAt = new Date().toISOString();
            
            localStorage.setItem('devx_users', JSON.stringify(users));
            
            // Update current user session
            this.currentUser.password = hashedNew;
            localStorage.setItem('devx_current_user', JSON.stringify(this.currentUser));
            
            // Clear form
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
            
            this.showNotification('Password changed successfully', 'success');
        }
    }

    // Change email (seller only)
    changeEmail() {
        if (this.currentUser.role !== 'seller') {
            this.showNotification('Email change is only available for sellers', 'error');
            return;
        }
        
        const newEmail = document.getElementById('newEmail').value;
        
        if (!newEmail) {
            this.showNotification('Please enter a new email address', 'error');
            return;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(newEmail)) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        // Check if email already exists
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const existingUser = users.find(u => u.email === newEmail && u.id !== this.currentUser.id);
        
        if (existingUser) {
            this.showNotification('Email address is already in use', 'error');
            return;
        }
        
        // Update email
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            users[userIndex].email = newEmail;
            users[userIndex].emailChangedAt = new Date().toISOString();
            
            localStorage.setItem('devx_users', JSON.stringify(users));
            
            // Update current user session
            this.currentUser.email = newEmail;
            localStorage.setItem('devx_current_user', JSON.stringify(this.currentUser));
            
            // Clear form
            document.getElementById('newEmail').value = '';
            
            this.showNotification('Email changed successfully', 'success');
        }
    }

    // Hash password helper
    hashPassword(password) {
        return btoa(password + 'devx_salt');
    }
}

// Initialize dashboard manager
console.log('Loading FIXED dashboard manager...');
const dashboardManager = new DashboardManager();
