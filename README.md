# DevX Prime - Digital Marketplace

A modern, dark-themed digital marketplace for services and products with role-based access control and manual payment system.

## 🚀 Features

- **Role-Based Access Control**: Admin, Seller, and Buyer roles
- **Manual Approval System**: Admin approval required for new registrations
- **Product Management**: Sellers can list and manage products
- **Order System**: Complete order tracking with manual payment IDs
- **Modern UI**: Dark theme with glassmorphism effects
- **Responsive Design**: Mobile-first approach
- **Local Storage**: Client-side data persistence

## 📁 Project Structure

```
devx-prime/
├── index.html              # Landing page
├── login.html              # User login
├── register.html           # User registration
├── dashboard.html          # Main dashboard (role-based)
├── css/
│   ├── main.css           # Global styles & glassmorphism
│   ├── components.css     # Reusable components
│   └── responsive.css     # Media queries
├── js/
│   ├── auth.js            # Authentication logic
│   ├── dashboard.js       # Dashboard functionality
│   ├── database.js        # Local storage management
│   └── utils.js           # Utility functions
├── assets/
│   ├── images/            # Product images & logos
│   └── icons/             # SVG icons
└── README.md              # This file
```

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: CSS Grid, Flexbox, Glassmorphism
- **Storage**: LocalStorage (client-side)
- **Design**: Dark Modern SaaS Theme

## 🔑 Default Credentials

### Admin Account
- **Email**: admin@devxprime.com
- **Password**: admin123

### Seller Account
- **Email**: seller@devxprime.com
- **Password**: seller123

### Buyer Account
- **Email**: buyer@devxprime.com
- **Password**: buyer123

## 🚀 Getting Started

1. **Clone or download** the project files
2. **Open** `index.html` in your web browser
3. **Register** a new account or use default credentials
4. **Wait for admin approval** (if registering as new user)
5. **Login** and access your dashboard

## 📋 User Roles & Permissions

### Admin
- ✅ Approve/reject user registrations
- ✅ Manage all users
- ✅ View all products and orders
- ✅ System statistics and reports
- ✅ Export data

### Seller
- ✅ Create and manage products
- ✅ View orders for their products
- ✅ Update order status
- ✅ View sales statistics

### Buyer
- ✅ Browse products
- ✅ Place orders
- ✅ View order history
- ✅ Cancel pending orders

## 🔄 User Flow

1. **Registration**: User signs up with desired role (seller/buyer)
2. **Pending Status**: New registrations require admin approval
3. **Approval**: Admin reviews and approves/rejects registrations
4. **Access**: Approved users can login and access their dashboard
5. **Marketplace**: Users can interact based on their role permissions

## 📊 Dashboard Features

### Overview
- Real-time statistics
- Order summaries
- Revenue tracking
- Product metrics

### Products (Sellers)
- Add new products
- Edit existing products
- Delete products
- Category management

### Orders
- Order history
- Status tracking
- Payment ID generation
- Status updates

### Profile Management
- Update personal information
- Change contact details
- Account settings

### Admin Panel
- User management
- Approval queue
- System statistics
- Data export

## 🎨 Design System

### Colors
- **Primary**: #6366f1 (Indigo)
- **Secondary**: #22d3ee (Cyan)
- **Success**: #10b981 (Green)
- **Warning**: #f59e0b (Amber)
- **Error**: #ef4444 (Red)

### Theme
- **Background**: Dark (#0f172a)
- **Surface**: Glass morphism with blur effects
- **Typography**: Inter font family
- **Responsive**: Mobile-first design

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🔧 Customization

### Adding New Roles
1. Update `auth.js` role checking logic
2. Add role-specific UI elements
3. Update dashboard navigation

### Modifying Payment System
1. Edit `dashboard.js` order creation logic
2. Update payment ID generation
3. Add payment status tracking

### Customizing Theme
1. Modify CSS variables in `main.css`
2. Update color scheme
3. Adjust glassmorphism effects

## 🗄️ Data Structure

### User Object
```javascript
{
  id: "user_timestamp",
  firstName: "John",
  lastName: "Doe",
  email: "user@example.com",
  password: "hashed_password",
  role: "buyer|seller|admin",
  status: "pending|approved",
  phone: "+1234567890",
  createdAt: "ISO_timestamp"
}
```

### Product Object
```javascript
{
  id: "product_timestamp",
  name: "Product Name",
  description: "Product description",
  price: 99.99,
  category: "digital|service|physical",
  sellerId: "seller_id",
  sellerName: "Seller Name",
  status: "active|inactive",
  createdAt: "ISO_timestamp"
}
```

### Order Object
```javascript
{
  id: "order_timestamp",
  productId: "product_id",
  productName: "Product Name",
  buyerId: "buyer_id",
  sellerId: "seller_id",
  amount: 99.99,
  status: "pending|completed|cancelled",
  paymentNo: "PAY_timestamp",
  createdAt: "ISO_timestamp"
}
```

## 🚀 Deployment

### Static Hosting
The application can be deployed to any static hosting service:
- Netlify
- Vercel
- GitHub Pages
- Firebase Hosting
- AWS S3

### Build Process
No build process required - it's a static website. Simply upload all files to your hosting provider.

## 🔒 Security Considerations

- Passwords are hashed using basic encoding (production should use proper hashing)
- Client-side storage (not suitable for sensitive data in production)
- No server-side validation (add server-side validation for production)
- Manual payment system (integrate with payment gateway for production)

## 🐛 Known Issues

- Password hashing is basic (upgrade to bcrypt for production)
- No email verification system
- Limited error handling
- No real-time updates

## 🚧 Future Enhancements

- [ ] Real-time notifications
- [ ] Email verification
- [ ] Payment gateway integration
- [ ] Product reviews and ratings
- [ ] Advanced search and filtering
- [ ] File upload for products
- [ ] Chat/messaging system
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions:
- Email: support@devxprime.com
- GitHub Issues: [Create an issue](https://github.com/your-repo/devx-prime/issues)

---

**DevX Prime** - Your trusted digital marketplace platform.
