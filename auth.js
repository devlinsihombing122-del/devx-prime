// Authentication System
class AuthSystem {
    constructor() {
        this.init();
    }

    init() {
        // Check if user is already logged in
        this.checkAuthStatus();
        
        // Setup form listeners
        this.setupFormListeners();
    }

    // Initialize database if not exists
    initDatabase() {
        if (!localStorage.getItem('devx_users')) {
            const defaultAdmin = {
                id: 'admin_001',
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@devxprime.com',
                password: this.hashPassword('admin123'),
                role: 'admin',
                status: 'approved',
                phone: '+1234567890',
                createdAt: new Date().toISOString()
            };
            
            const defaultSeller = {
                id: 'seller_001',
                firstName: 'John',
                lastName: 'Seller',
                email: 'seller@devxprime.com',
                password: this.hashPassword('seller123'),
                role: 'seller',
                status: 'approved',
                phone: '+1987654321',
                createdAt: new Date().toISOString()
            };
            
            const defaultBuyer = {
                id: 'buyer_001',
                firstName: 'Jane',
                lastName: 'Buyer',
                email: 'buyer@devxprime.com',
                password: this.hashPassword('buyer123'),
                role: 'buyer',
                status: 'approved',
                phone: '+1122334455',
                createdAt: new Date().toISOString()
            };
            
            localStorage.setItem('devx_users', JSON.stringify([defaultAdmin, defaultSeller, defaultBuyer]));
            console.log('Default users created');
        }
    }

    // Simple password hashing (in production, use proper hashing)
    hashPassword(password) {
        return btoa(password + 'devx_salt');
    }

    // Verify password
    verifyPassword(password, hash) {
        return this.hashPassword(password) === hash;
    }

    // Check authentication status
    checkAuthStatus() {
        const currentUser = localStorage.getItem('devx_current_user');
        if (currentUser) {
            const user = JSON.parse(currentUser);
            if (window.location.pathname.includes('dashboard.html')) {
                this.setupDashboard(user);
            }
            // Don't auto-redirect to dashboard from other pages
        } else if (window.location.pathname.includes('dashboard.html')) {
            // Redirect to login if not authenticated
            window.location.href = 'login.html';
        }
    }

    // Setup form listeners
    setupFormListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
    }

    // Handle login
    handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');
        
        console.log('Login attempt:', email);
        
        // Get user directly from localStorage
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const user = users.find(u => u.email === email);
        
        console.log('User found:', !!user);
        
        if (!user) {
            this.showNotification('User not found', 'error');
            return;
        }
        
        // Verify password
        const hashedPassword = this.hashPassword(password);
        console.log('Password match:', hashedPassword === user.password);
        
        if (hashedPassword !== user.password) {
            this.showNotification('Invalid password', 'error');
            return;
        }
        
        if (user.status !== 'approved') {
            this.showNotification('Your account is pending approval', 'warning');
            return;
        }
        
        // Store current user session
        localStorage.setItem('devx_current_user', JSON.stringify(user));
        
        this.showNotification('Login successful', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    }

    // Get client IP (simplified version)
    async getClientIP() {
        try {
            // In production, use a proper IP detection service
            return 'client_ip_' + Date.now();
        } catch (error) {
            return 'unknown';
        }
    }

    // Handle registration
    handleRegister(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const firstName = formData.get('firstName');
        const lastName = formData.get('lastName');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const role = formData.get('role');
        const phone = formData.get('phone');
        
        // Validation
        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters', 'error');
            return;
        }
        
        // Initialize database if needed
        this.initDatabase();
        
        // Get users from storage
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        
        // Check if user already exists
        if (users.find(u => u.email === email)) {
            this.showNotification('User with this email already exists', 'error');
            return;
        }
        
        // Create new user
        const newUser = {
            id: 'user_' + Date.now(),
            firstName,
            lastName,
            email,
            password: this.hashPassword(password),
            role,
            status: 'pending', // Pending admin approval
            phone,
            createdAt: new Date().toISOString()
        };
        
        // Add to users array
        users.push(newUser);
        localStorage.setItem('devx_users', JSON.stringify(users));
        
        this.showNotification('Registration successful! Please wait for admin approval.', 'success');
        
        // Clear form
        e.target.reset();
        
        // Redirect to login after delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }

    // Handle logout
    handleLogout() {
        localStorage.removeItem('devx_current_user');
        this.showNotification('Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }

    // Clear all auth data (for testing)
    clearAuthData() {
        localStorage.removeItem('devx_current_user');
        localStorage.removeItem('devx_login_attempts');
        console.log('Auth data cleared');
    }

    // Setup dashboard based on user role
    setupDashboard(user) {
        // Update user display
        const userDisplay = document.getElementById('userDisplay');
        if (userDisplay) {
            userDisplay.textContent = `${user.firstName} ${user.lastName}`;
        }
        
        const userName = document.getElementById('userName');
        if (userName) {
            userName.textContent = user.firstName;
        }
        
        // Show/hide role-specific elements
        if (user.role === 'seller') {
            document.querySelectorAll('.seller-only').forEach(el => {
                el.style.display = 'block';
            });
            document.querySelectorAll('.seller-menu').forEach(el => {
                el.style.display = 'block';
            });
        }
        
        if (user.role === 'admin') {
            document.querySelectorAll('.admin-only').forEach(el => {
                el.style.display = 'block';
            });
            document.querySelectorAll('.admin-menu').forEach(el => {
                el.style.display = 'block';
            });
        }
        
        // Setup menu navigation
        this.setupMenuNavigation();
        
        // Load dashboard data
        this.loadDashboardData(user);
    }

    // Setup menu navigation
    setupMenuNavigation() {
        const menuItems = document.querySelectorAll('.menu-item');
        const sections = document.querySelectorAll('.dashboard-section');
        
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                
                const targetSection = item.dataset.section;
                
                // Update active menu item
                menuItems.forEach(mi => mi.classList.remove('active'));
                item.classList.add('active');
                
                // Show target section
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === targetSection) {
                        section.classList.add('active');
                    }
                });
            });
        });
    }

    // Load dashboard data
    loadDashboardData(user) {
        // Load stats
        this.loadStats(user);
        
        // Load products
        this.loadProducts(user);
        
        // Load orders
        this.loadOrders(user);
        
        // Load profile
        this.loadProfile(user);
        
        // Load admin data if applicable
        if (user.role === 'admin') {
            this.loadUsers();
            this.loadApprovals();
        }
    }

    // Load statistics
    loadStats(user) {
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        
        let userOrders = orders;
        let userProducts = products;
        
        if (user.role === 'seller') {
            userProducts = products.filter(p => p.sellerId === user.id);
            userOrders = orders.filter(o => userProducts.some(p => p.id === o.productId));
        } else if (user.role === 'buyer') {
            userOrders = orders.filter(o => o.buyerId === user.id);
        }
        
        const totalOrders = userOrders.length;
        const totalRevenue = userOrders
            .filter(o => o.status === 'completed')
            .reduce((sum, order) => sum + (order.amount || 0), 0);
        const activeProducts = userProducts.filter(p => p.status === 'active').length;
        
        document.getElementById('totalOrders').textContent = totalOrders;
        document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
        document.getElementById('activeProducts').textContent = activeProducts;
        document.getElementById('avgRating').textContent = '4.5'; // Placeholder
    }

    // Load products
    loadProducts(user) {
        const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
        const productsGrid = document.getElementById('productsGrid');
        
        if (!productsGrid) return;
        
        let userProducts = products;
        if (user.role === 'seller') {
            userProducts = products.filter(p => p.sellerId === user.id);
        }
        
        productsGrid.innerHTML = '';
        
        if (userProducts.length === 0) {
            productsGrid.innerHTML = '<p class="text-center">No products found</p>';
            return;
        }
        
        userProducts.forEach(product => {
            const productCard = this.createProductCard(product, user);
            productsGrid.appendChild(productCard);
        });
    }

    // Create product card
    createProductCard(product, user) {
        const card = document.createElement('div');
        card.className = 'product-card glass-card';
        
        const actions = user.role === 'seller' ? 
            `<button class="btn btn-outline" onclick="authSystem.editProduct('${product.id}')">Edit</button>
             <button class="btn btn-outline" onclick="authSystem.deleteProduct('${product.id}')">Delete</button>` :
            `<button class="btn btn-primary" onclick="authSystem.orderProduct('${product.id}')">Order</button>`;
        
        card.innerHTML = `
            <div class="product-header">
                <div>
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-price">$${product.price}</p>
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
    loadOrders(user) {
        const orders = JSON.parse(localStorage.getItem('devx_orders') || '[]');
        const ordersList = document.getElementById('ordersList');
        
        if (!ordersList) return;
        
        let userOrders = orders;
        if (user.role === 'seller') {
            const products = JSON.parse(localStorage.getItem('devx_products') || '[]');
            const sellerProducts = products.filter(p => p.sellerId === user.id);
            userOrders = orders.filter(o => sellerProducts.some(p => p.id === o.productId));
        } else if (user.role === 'buyer') {
            userOrders = orders.filter(o => o.buyerId === user.id);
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
        
        card.innerHTML = `
            <div class="order-info">
                <div class="order-id">Order #${order.id}</div>
                <div class="order-details">
                    ${order.productName} - $${order.amount} - ${new Date(order.createdAt).toLocaleDateString()}
                </div>
            </div>
            <span class="order-status ${statusClass}">${order.status}</span>
        `;
        
        return card;
    }

    // Load profile
    loadProfile(user) {
        const profileForm = document.getElementById('profileForm');
        if (!profileForm) return;
        
        profileForm.firstName.value = user.firstName;
        profileForm.lastName.value = user.lastName;
        profileForm.email.value = user.email;
        profileForm.phone.value = user.phone;
        
        profileForm.addEventListener('submit', (e) => this.updateProfile(e));
    }

    // Update profile
    updateProfile(e) {
        e.preventDefault();
        
        const currentUser = JSON.parse(localStorage.getItem('devx_current_user'));
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        
        const formData = new FormData(e.target);
        const updatedUser = {
            ...currentUser,
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone')
        };
        
        // Update in users array
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = updatedUser;
            localStorage.setItem('devx_users', JSON.stringify(users));
            localStorage.setItem('devx_current_user', JSON.stringify(updatedUser));
        }
        
        this.showNotification('Profile updated successfully', 'success');
    }

    // Load users (admin only)
    loadUsers() {
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const usersList = document.getElementById('usersList');
        
        if (!usersList) return;
        
        usersList.innerHTML = '';
        
        users.forEach(user => {
            const userCard = this.createUserCard(user);
            usersList.appendChild(userCard);
        });
    }

    // Create user card
    createUserCard(user) {
        const card = document.createElement('div');
        card.className = 'user-card glass-card';
        
        card.innerHTML = `
            <div class="user-info">
                <h3>${user.firstName} ${user.lastName}</h3>
                <p>${user.email} - ${user.phone}</p>
            </div>
            <span class="user-role">${user.role} (${user.status})</span>
            <div class="user-actions">
                ${user.status === 'pending' ? 
                    `<button class="btn btn-primary" onclick="authSystem.approveUser('${user.id}')">Approve</button>` : ''}
                <button class="btn btn-outline" onclick="authSystem.deleteUser('${user.id}')">Delete</button>
            </div>
        `;
        
        return card;
    }

    // Load approvals (admin only)
    loadApprovals() {
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const pendingUsers = users.filter(u => u.status === 'pending');
        const approvalsList = document.getElementById('approvalsList');
        
        if (!approvalsList) return;
        
        approvalsList.innerHTML = '';
        
        if (pendingUsers.length === 0) {
            approvalsList.innerHTML = '<p class="text-center">No pending approvals</p>';
            return;
        }
        
        pendingUsers.forEach(user => {
            const approvalCard = this.createApprovalCard(user);
            approvalsList.appendChild(approvalCard);
        });
    }

    // Create approval card
    createApprovalCard(user) {
        const card = document.createElement('div');
        card.className = 'approval-card glass-card';
        
        card.innerHTML = `
            <div class="approval-info">
                <h3>${user.firstName} ${user.lastName}</h3>
                <p>${user.email} - ${user.phone}</p>
                <p>Requested Role: ${user.role}</p>
            </div>
            <div class="approval-actions">
                <button class="btn btn-primary" onclick="authSystem.approveUser('${user.id}')">Approve</button>
                <button class="btn btn-outline" onclick="authSystem.rejectUser('${user.id}')">Reject</button>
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
            localStorage.setItem('devx_users', JSON.stringify(users));
            
            this.showNotification('User approved successfully', 'success');
            this.loadApprovals();
            this.loadUsers();
        }
    }

    // Reject user
    rejectUser(userId) {
        const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
        const updatedUsers = users.filter(u => u.id !== userId);
        
        localStorage.setItem('devx_users', JSON.stringify(updatedUsers));
        
        this.showNotification('User rejected and removed', 'success');
        this.loadApprovals();
        this.loadUsers();
    }

    // Delete user
    deleteUser(userId) {
        if (confirm('Are you sure you want to delete this user?')) {
            const users = JSON.parse(localStorage.getItem('devx_users') || '[]');
            const updatedUsers = users.filter(u => u.id !== userId);
            
            localStorage.setItem('devx_users', JSON.stringify(updatedUsers));
            
            this.showNotification('User deleted successfully', 'success');
            this.loadUsers();
        }
    }

    // Order product
    orderProduct(productId) {
        const currentUser = JSON.parse(localStorage.getItem('devx_current_user'));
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
            buyerId: currentUser.id,
            sellerId: product.sellerId,
            amount: product.price,
            status: 'pending',
            paymentNo: 'PAY' + Date.now(),
            createdAt: new Date().toISOString()
        };
        
        orders.push(newOrder);
        localStorage.setItem('devx_orders', JSON.stringify(orders));
        
        this.showNotification('Order placed successfully', 'success');
        this.loadOrders(currentUser);
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '9999',
            opacity: '0',
            transform: 'translateX(100%)',
            transition: 'all 0.3s ease'
        });
        
        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        
        notification.style.background = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize auth system
const authSystem = new AuthSystem();
