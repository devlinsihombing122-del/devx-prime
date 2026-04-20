// Database Management System
class DatabaseManager {
    constructor() {
        this.init();
    }

    init() {
        // Initialize database if not exists
        this.initializeDatabase();
    }

    // Initialize database with default data
    initializeDatabase() {
        // Initialize users if not exists
        if (!localStorage.getItem('devx_users')) {
            const defaultUsers = [
                {
                    id: 'admin_001',
                    firstName: 'Admin',
                    lastName: 'User',
                    email: 'admin@devxprime.com',
                    password: btoa('admin123' + 'devx_salt'),
                    role: 'admin',
                    status: 'approved',
                    phone: '+1234567890',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'seller_001',
                    firstName: 'John',
                    lastName: 'Seller',
                    email: 'seller@devxprime.com',
                    password: btoa('seller123' + 'devx_salt'),
                    role: 'seller',
                    status: 'approved',
                    phone: '+1987654321',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'buyer_001',
                    firstName: 'Jane',
                    lastName: 'Buyer',
                    email: 'buyer@devxprime.com',
                    password: btoa('buyer123' + 'devx_salt'),
                    role: 'buyer',
                    status: 'approved',
                    phone: '+1122334455',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('devx_users', JSON.stringify(defaultUsers));
        }

        // Initialize products if not exists
        if (!localStorage.getItem('devx_products')) {
            const defaultProducts = [
                {
                    id: 'product_001',
                    name: 'Web Development Service',
                    description: 'Complete web development service with modern technologies',
                    price: 999.99,
                    category: 'service',
                    sellerId: 'seller_001',
                    sellerName: 'John Seller',
                    status: 'active',
                    verified: true,
                    image: 'https://picsum.photos/seed/webdev/300/200.jpg',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'product_002',
                    name: 'UI/UX Design Package',
                    description: 'Professional UI/UX design for your application',
                    price: 599.99,
                    category: 'service',
                    sellerId: 'seller_001',
                    sellerName: 'John Seller',
                    status: 'active',
                    verified: true,
                    image: 'https://picsum.photos/seed/uidesign/300/200.jpg',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'product_003',
                    name: 'Mobile App Template',
                    description: 'React Native mobile app template with source code',
                    price: 299.99,
                    category: 'digital',
                    sellerId: 'seller_001',
                    sellerName: 'John Seller',
                    status: 'active',
                    verified: true,
                    image: 'https://picsum.photos/seed/mobileapp/300/200.jpg',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('devx_products', JSON.stringify(defaultProducts));
        }

        // Initialize system settings if not exists
        if (!localStorage.getItem('devx_settings')) {
            const defaultSettings = {
                adminCommission: 10, // 10% commission
                minWithdrawal: 50000, // Minimum withdrawal amount in IDR
                paymentMethods: ['qris', 'dana', 'gopay', 'ovo', 'bank_transfer'],
                verificationRequired: true,
                autoApproveSellers: false,
                adminPhone: '+6281274164954', // Admin phone for SMS notifications
                securityEnabled: true,
                auditLogging: true,
                maxLoginAttempts: 3,
                sessionTimeout: 3600 // 1 hour
            };
            localStorage.setItem('devx_settings', JSON.stringify(defaultSettings));
        }

        // Initialize audit logs if not exists
        if (!localStorage.getItem('devx_audit_logs')) {
            localStorage.setItem('devx_audit_logs', JSON.stringify([]));
        }

        // Initialize seller requests if not exists
        if (!localStorage.getItem('devx_seller_requests')) {
            localStorage.setItem('devx_seller_requests', JSON.stringify([]));
        }

        // Initialize orders if not exists
        if (!localStorage.getItem('devx_orders')) {
            const defaultOrders = [
                {
                    id: 'order_001',
                    productId: 'product_001',
                    productName: 'Web Development Service',
                    buyerId: 'buyer_001',
                    sellerId: 'seller_001',
                    amount: 999.99,
                    status: 'completed',
                    paymentNo: 'PAY1640995200000',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'order_002',
                    productId: 'product_002',
                    productName: 'UI/UX Design Package',
                    buyerId: 'buyer_001',
                    sellerId: 'seller_001',
                    amount: 599.99,
                    status: 'pending',
                    paymentNo: 'PAY1640995300000',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('devx_orders', JSON.stringify(defaultOrders));
        }
    }

    // Generic CRUD operations
    create(table, data) {
        const items = this.getAll(table);
        const newItem = {
            id: this.generateId(table),
            ...data,
            createdAt: new Date().toISOString()
        };
        items.push(newItem);
        this.save(table, items);
        return newItem;
    }

    getAll(table) {
        return JSON.parse(localStorage.getItem(`devx_${table}`) || '[]');
    }

    getById(table, id) {
        const items = this.getAll(table);
        return items.find(item => item.id === id);
    }

    update(table, id, data) {
        const items = this.getAll(table);
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = {
                ...items[index],
                ...data,
                updatedAt: new Date().toISOString()
            };
            this.save(table, items);
            return items[index];
        }
        return null;
    }

    delete(table, id) {
        const items = this.getAll(table);
        const filteredItems = items.filter(item => item.id !== id);
        this.save(table, filteredItems);
        return true;
    }

    save(table, data) {
        localStorage.setItem(`devx_${table}`, JSON.stringify(data));
    }

    generateId(table) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `${table}_${timestamp}_${random}`;
    }

    // User specific operations
    createUser(userData) {
        return this.create('users', userData);
    }

    getUserByEmail(email) {
        const users = this.getAll('users');
        return users.find(user => user.email === email);
    }

    updateUserStatus(userId, status) {
        return this.update('users', userId, { status });
    }

    // Product specific operations
    createProduct(productData) {
        return this.create('products', productData);
    }

    getProductsBySeller(sellerId) {
        const products = this.getAll('products');
        return products.filter(product => product.sellerId === sellerId);
    }

    updateProductStatus(productId, status) {
        return this.update('products', productId, { status });
    }

    // Order specific operations
    createOrder(orderData) {
        return this.create('orders', orderData);
    }

    getOrdersByBuyer(buyerId) {
        const orders = this.getAll('orders');
        return orders.filter(order => order.buyerId === buyerId);
    }

    getOrdersBySeller(sellerId) {
        const orders = this.getAll('orders');
        const products = this.getAll('products');
        const sellerProducts = products.filter(product => product.sellerId === sellerId);
        return orders.filter(order => sellerProducts.some(product => product.id === order.productId));
    }

    updateOrderStatus(orderId, status) {
        return this.update('orders', orderId, { status });
    }

    // Analytics and reporting
    getDashboardStats(userId, userRole) {
        const orders = this.getAll('orders');
        const products = this.getAll('products');
        
        let userOrders = orders;
        let userProducts = products;
        
        if (userRole === 'seller') {
            userProducts = products.filter(p => p.sellerId === userId);
            userOrders = orders.filter(o => userProducts.some(p => p.id === o.productId));
        } else if (userRole === 'buyer') {
            userOrders = orders.filter(o => o.buyerId === userId);
        }
        
        const totalOrders = userOrders.length;
        const totalRevenue = userOrders
            .filter(o => o.status === 'completed')
            .reduce((sum, order) => sum + (order.amount || 0), 0);
        const activeProducts = userProducts.filter(p => p.status === 'active').length;
        const pendingOrders = userOrders.filter(o => o.status === 'pending').length;
        
        return {
            totalOrders,
            totalRevenue,
            activeProducts,
            pendingOrders
        };
    }

    getSystemStats() {
        const users = this.getAll('users');
        const products = this.getAll('products');
        const orders = this.getAll('orders');
        
        return {
            totalUsers: users.length,
            totalProducts: products.length,
            totalOrders: orders.length,
            totalRevenue: orders
                .filter(o => o.status === 'completed')
                .reduce((sum, order) => sum + (order.amount || 0), 0),
            pendingUsers: users.filter(u => u.status === 'pending').length,
            activeSellers: users.filter(u => u.role === 'seller' && u.status === 'approved').length,
            activeBuyers: users.filter(u => u.role === 'buyer' && u.status === 'approved').length
        };
    }

    // Search and filter
    searchProducts(query) {
        const products = this.getAll('products');
        return products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.description.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase())
        );
    }

    filterOrders(status) {
        const orders = this.getAll('orders');
        if (status === 'all') return orders;
        return orders.filter(order => order.status === status);
    }

    // Data export and backup
    exportAllData() {
        return {
            users: this.getAll('users'),
            products: this.getAll('products'),
            orders: this.getAll('orders'),
            exportDate: new Date().toISOString()
        };
    }

    importData(data) {
        if (data.users) this.save('users', data.users);
        if (data.products) this.save('products', data.products);
        if (data.orders) this.save('orders', data.orders);
        return true;
    }

    // Data validation
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePhone(phone) {
        const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
        return phoneRegex.test(phone);
    }

    validatePassword(password) {
        return password.length >= 6;
    }

    // Cleanup and maintenance
    cleanupOldData() {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        
        // Clean up old cancelled orders
        const orders = this.getAll('orders');
        const filteredOrders = orders.filter(order => {
            if (order.status === 'cancelled') {
                const orderDate = new Date(order.createdAt);
                return orderDate > thirtyDaysAgo;
            }
            return true;
        });
        this.save('orders', filteredOrders);
        
        return true;
    }

    // Seller verification
    verifySeller(sellerId) {
        const users = this.getAll('users');
        const userIndex = users.findIndex(u => u.id === sellerId);
        
        if (userIndex !== -1) {
            users[userIndex].verified = true;
            users[userIndex].verifiedAt = new Date().toISOString();
            this.save('users', users);
            
            // Update seller's products to verified
            const products = this.getAll('products');
            products.forEach(product => {
                if (product.sellerId === sellerId) {
                    product.verified = true;
                }
            });
            this.save('products', products);
            
            return true;
        }
        
        return false;
    }

    // Commission calculation
    calculateCommission(amount) {
        const settings = this.getSettings();
        return (amount * settings.adminCommission) / 100;
    }

    // Get seller earnings
    getSellerEarnings(sellerId) {
        const orders = this.getAll('orders');
        const sellerOrders = orders.filter(o => o.sellerId === sellerId && o.status === 'completed');
        
        const totalRevenue = sellerOrders.reduce((sum, order) => sum + (order.amount || 0), 0);
        const totalCommission = sellerOrders.reduce((sum, order) => sum + this.calculateCommission(order.amount || 0), 0);
        
        return {
            totalRevenue,
            totalCommission,
            netEarnings: totalRevenue - totalCommission,
            orderCount: sellerOrders.length
        };
    }

    // Get admin earnings
    getAdminEarnings() {
        const orders = this.getAll('orders');
        const completedOrders = orders.filter(o => o.status === 'completed');
        
        return completedOrders.reduce((sum, order) => sum + this.calculateCommission(order.amount || 0), 0);
    }

    // Get settings
    getSettings() {
        return JSON.parse(localStorage.getItem('devx_settings') || '{}');
    }

    // Update settings
    updateSettings(newSettings) {
        const currentSettings = this.getSettings();
        const updatedSettings = { ...currentSettings, ...newSettings };
        localStorage.setItem('devx_settings', JSON.stringify(updatedSettings));
        return updatedSettings;
    }

    // Create withdrawal request
    createWithdrawalRequest(sellerId, amount, paymentMethod, paymentDetails) {
        const withdrawal = {
            id: this.generateId('withdrawal'),
            sellerId,
            amount,
            paymentMethod,
            paymentDetails,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        const withdrawals = JSON.parse(localStorage.getItem('devx_withdrawals') || '[]');
        withdrawals.push(withdrawal);
        localStorage.setItem('devx_withdrawals', JSON.stringify(withdrawals));
        
        return withdrawal;
    }

    // Get withdrawal requests
    getWithdrawalRequests(sellerId = null) {
        const withdrawals = JSON.parse(localStorage.getItem('devx_withdrawals') || '[]');
        
        if (sellerId) {
            return withdrawals.filter(w => w.sellerId === sellerId);
        }
        
        return withdrawals;
    }

    // Update withdrawal status
    updateWithdrawalStatus(withdrawalId, status) {
        const withdrawals = JSON.parse(localStorage.getItem('devx_withdrawals') || '[]');
        const index = withdrawals.findIndex(w => w.id === withdrawalId);
        
        if (index !== -1) {
            withdrawals[index].status = status;
            withdrawals[index].updatedAt = new Date().toISOString();
            localStorage.setItem('devx_withdrawals', JSON.stringify(withdrawals));
            return withdrawals[index];
        }
        
        return null;
    }

    // Anti-scam: Report user
    reportUser(reporterId, reportedUserId, reason) {
        const report = {
            id: this.generateId('report'),
            reporterId,
            reportedUserId,
            reason,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        const reports = JSON.parse(localStorage.getItem('devx_reports') || '[]');
        reports.push(report);
        localStorage.setItem('devx_reports', JSON.stringify(reports));
        
        return report;
    }

    // Get reports
    getReports() {
        return JSON.parse(localStorage.getItem('devx_reports') || '[]');
    }

    // Update report status
    updateReportStatus(reportId, status, action) {
        const reports = JSON.parse(localStorage.getItem('devx_reports') || '[]');
        const index = reports.findIndex(r => r.id === reportId);
        
        if (index !== -1) {
            reports[index].status = status;
            reports[index].action = action;
            reports[index].updatedAt = new Date().toISOString();
            localStorage.setItem('devx_reports', JSON.stringify(reports));
            return reports[index];
        }
        
        return null;
    }

    // Enhanced security methods

    // Create seller request with SMS notification
    createSellerRequest(userData) {
        const requestId = this.generateId('seller_req');
        const request = {
            id: requestId,
            name: userData.firstName + ' ' + userData.lastName,
            email: userData.email,
            phone: userData.phone || '',
            businessName: userData.businessName || '',
            businessDescription: userData.businessDescription || '',
            status: 'pending',
            createdAt: new Date().toISOString(),
            requestType: 'seller_registration'
        };

        const requests = JSON.parse(localStorage.getItem('devx_seller_requests') || '[]');
        requests.push(request);
        localStorage.setItem('devx_seller_requests', JSON.stringify(requests));

        // Log audit
        this.logAudit('seller_request_created', {
            requestId: requestId,
            email: userData.email,
            ip: userData.ip || 'unknown'
        });

        // Send SMS notification to admin
        this.sendAdminSMS(request);

        return request;
    }

    // Send SMS notification to admin
    sendAdminSMS(request) {
        const settings = this.getSettings();
        const message = `DevX Prime - Permohonan Penjual Baru:\nNama: ${request.name}\nEmail: ${request.email}\nBusiness: ${request.businessName}\nMohon persetujuan segera!`;
        
        // In production, this would integrate with SMS API
        console.log('SMS to Admin:', settings.adminPhone);
        console.log('Message:', message);
        
        // For demo purposes, store SMS in logs
        const smsLog = {
            to: settings.adminPhone,
            message: message,
            timestamp: new Date().toISOString(),
            type: 'seller_request_notification'
        };
        
        const logs = JSON.parse(localStorage.getItem('devx_sms_logs') || '[]');
        logs.push(smsLog);
        localStorage.setItem('devx_sms_logs', JSON.stringify(logs));
    }

    // Approve seller request and create credentials
    approveSellerRequest(requestId, adminId) {
        const requests = JSON.parse(localStorage.getItem('devx_seller_requests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex === -1) return null;

        const request = requests[requestIndex];
        
        // Generate secure email and password
        const credentials = this.generateSecureCredentials(request.name, request.email);
        
        // Create seller user account
        const sellerData = {
            id: this.generateId('user'),
            firstName: request.name.split(' ')[0],
            lastName: request.name.split(' ').slice(1).join(' '),
            email: credentials.email,
            password: credentials.password,
            phone: request.phone,
            role: 'seller',
            status: 'approved',
            verified: true,
            approvedBy: adminId,
            approvedAt: new Date().toISOString(),
            businessName: request.businessName,
            businessDescription: request.businessDescription,
            createdAt: new Date().toISOString()
        };

        // Add to users
        const users = this.getAll('users');
        users.push(sellerData);
        this.save('users', users);

        // Update request status
        requests[requestIndex].status = 'approved';
        requests[requestIndex].approvedBy = adminId;
        requests[requestIndex].approvedAt = new Date().toISOString();
        requests[requestIndex].credentials = credentials;
        localStorage.setItem('devx_seller_requests', JSON.stringify(requests));

        // Log audit
        this.logAudit('seller_request_approved', {
            requestId: requestId,
            sellerId: sellerData.id,
            adminId: adminId,
            email: credentials.email
        });

        return {
            seller: sellerData,
            credentials: credentials
        };
    }

    // Generate secure email and password
    generateSecureCredentials(name, originalEmail) {
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 8);
        
        // Generate secure email
        const email = `seller${randomId}@devxprime.com`;
        
        // Generate strong password
        const password = this.generateStrongPassword();
        
        return {
            email: email,
            password: password,
            originalEmail: originalEmail,
            instructions: `Email: ${email}\nPassword: ${password}\n\nLogin dengan kredensial ini. Ganti password setelah login pertama.`
        };
    }

    // Generate strong password
    generateStrongPassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    // Reject seller request
    rejectSellerRequest(requestId, adminId, reason) {
        const requests = JSON.parse(localStorage.getItem('devx_seller_requests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex === -1) return false;

        requests[requestIndex].status = 'rejected';
        requests[requestIndex].rejectedBy = adminId;
        requests[requestIndex].rejectedAt = new Date().toISOString();
        requests[requestIndex].rejectionReason = reason;
        
        localStorage.setItem('devx_seller_requests', JSON.stringify(requests));

        // Log audit
        this.logAudit('seller_request_rejected', {
            requestId: requestId,
            adminId: adminId,
            reason: reason
        });

        return true;
    }

    // Get seller requests
    getSellerRequests(status = null) {
        const requests = JSON.parse(localStorage.getItem('devx_seller_requests') || '[]');
        
        if (status) {
            return requests.filter(r => r.status === status);
        }
        
        return requests;
    }

    // Log audit trail
    logAudit(action, details) {
        const settings = this.getSettings();
        
        if (!settings.auditLogging) return;

        const auditLog = {
            id: this.generateId('audit'),
            action: action,
            details: details,
            timestamp: new Date().toISOString(),
            userId: this.getCurrentUser?.()?.id || 'system',
            ip: details.ip || 'unknown'
        };

        const logs = JSON.parse(localStorage.getItem('devx_audit_logs') || '[]');
        logs.push(auditLog);
        
        // Keep only last 1000 logs
        if (logs.length > 1000) {
            logs.splice(0, logs.length - 1000);
        }
        
        localStorage.setItem('devx_audit_logs', JSON.stringify(logs));
    }

    // Get audit logs
    getAuditLogs(action = null, userId = null) {
        const logs = JSON.parse(localStorage.getItem('devx_audit_logs') || '[]');
        
        let filteredLogs = logs;
        
        if (action) {
            filteredLogs = filteredLogs.filter(log => log.action === action);
        }
        
        if (userId) {
            filteredLogs = filteredLogs.filter(log => log.details.userId === userId);
        }
        
        return filteredLogs.reverse(); // Most recent first
    }

    // Security: Check login attempts
    checkLoginAttempts(email) {
        const attempts = JSON.parse(localStorage.getItem('devx_login_attempts') || '[]');
        const userAttempts = attempts.filter(a => a.email === email && a.timestamp > new Date(Date.now() - 15*60*1000).toISOString());
        
        const settings = this.getSettings();
        return userAttempts.length < settings.maxLoginAttempts;
    }

    // Security: Record failed login attempt
    recordFailedAttempt(email, ip) {
        const attempts = JSON.parse(localStorage.getItem('devx_login_attempts') || '[]');
        attempts.push({
            email: email,
            ip: ip,
            timestamp: new Date().toISOString()
        });
        
        // Clean old attempts
        const recent = attempts.filter(a => a.timestamp > new Date(Date.now() - 15*60*1000).toISOString());
        localStorage.setItem('devx_login_attempts', JSON.stringify(recent));
    }

    // Security: Clear login attempts on successful login
    clearLoginAttempts(email) {
        const attempts = JSON.parse(localStorage.getItem('devx_login_attempts') || '[]');
        const filtered = attempts.filter(a => a.email !== email);
        localStorage.setItem('devx_login_attempts', JSON.stringify(filtered));
    }

    // Get current user (for audit logging)
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('devx_current_user') || 'null');
    }

    // Reset database (for development)
    resetDatabase() {
        localStorage.removeItem('devx_users');
        localStorage.removeItem('devx_products');
        localStorage.removeItem('devx_orders');
        localStorage.removeItem('devx_settings');
        localStorage.removeItem('devx_withdrawals');
        localStorage.removeItem('devx_reports');
        localStorage.removeItem('devx_audit_logs');
        localStorage.removeItem('devx_seller_requests');
        localStorage.removeItem('devx_login_attempts');
        localStorage.removeItem('devx_sms_logs');
        this.initializeDatabase();
        return true;
    }
}

// Initialize database manager
const db = new DatabaseManager();
