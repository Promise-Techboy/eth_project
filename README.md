# ETH Miner - Ethereum Mining Simulator

A full-featured web application for simulating Ethereum mining with user authentication, transaction tracking, session management, and admin controls.

## 🎯 Features

### Core Features
- ✅ **User Registration & Login** - Secure authentication with password encryption
- ✅ **Mining Simulation** - Click-to-mine with realistic speed generation
- ✅ **Real-time Balance** - Track ETH balance with localStorage persistence
- ✅ **Deposit & Withdrawal** - Simulate crypto transactions
- ✅ **Transaction History** - Complete tracking of all user activities
- ✅ **User Profiles** - Customizable user settings and preferences
- ✅ **Session Management** - Auto-logout after inactivity with warning
- ✅ **Admin Dashboard** - Monitor all users and system statistics
- ✅ **Data Export** - Download user data and full backups
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

### Security Features
- 🔐 Password encryption with encryptData/decryptData
- 🔐 Session timeout protection
- 🔐 Form validation with error feedback
- 🔐 Protected admin panel with password
- 🔐 Cross-tab balance synchronization

### User Experience
- 🎨 Beautiful gradient UI (purple/cyan theme)
- 🎨 Smooth animations and transitions
- 🎨 Toast notifications for user feedback
- 🎨 Modal dialogs for transactions
- 🎨 Form validation UI with helpful errors
- 🎨 Mobile-responsive layout

## 📁 Project Structure

```
eth_project/
├── index.html                 # Landing page
├── pages/                      # Application pages
│   ├── registration.html       # User signup
│   ├── login.html             # User login
│   ├── eth-dashboard.html     # Mining dashboard
│   ├── profile.html           # User profile & settings
│   ├── deposit-eth.html       # Deposit page
│   ├── admin.html             # Admin dashboard
│   ├── 404.html              # Not found page
│   ├── error.html            # Error page
│   └── ...
├── src/
│   ├── js/
│   │   ├── config.js         # Global configuration
│   │   ├── utils.js          # Utility functions
│   │   ├── api.js            # API calls
│   │   ├── registration.js   # Registration logic
│   │   ├── login.js          # Login logic
│   │   ├── dashboard.js      # Dashboard logic
│   │   └── session.js        # Session management
│   └── styles/
│       ├── common.css        # Shared styles
│       ├── dashboard.css     # Dashboard styles
│       ├── Login-Eth.css     # Auth pages styles
│       └── deposit-eth.css   # Deposit page styles
├── assets/
│   └── images/               # Image files
└── README.md                 # This file
```

## 🚀 Getting Started

1. **Open the application**
   - Open `index.html` in your web browser

2. **Create an account**
   - Click "Sign Up Now" on the landing page
   - Enter username and password
   - You'll be automatically logged in and directed to the dashboard

3. **Make your first deposit**
   - Click the "Deposit" button on the dashboard
   - Enter deposit amount and ethereum address
   - Your balance will be updated

4. **Start mining**
   - Click the Ξ (Ethereum) logo to start mining
   - Mining will automatically earn ETH based on speed simulation
   - Click again to stop mining

5. **View transactions**
   - Click "Transactions" in the dashboard header
   - View your complete transaction history

## 🛠️ Advanced Functions

### Session Management
- Auto-logout after 30 minutes of inactivity
- 5-minute warning before session expiration
- Activity listeners on mouse, keyboard, and touch events
- Session extension on user activity

### Transaction Tracking
```javascript
addTransaction(username, {
  type: 'mining',      // 'mining', 'deposit', 'withdraw'
  amount: 0.0001,
  description: 'Mining earnings',
  status: 'completed'
});
```

### User Profiles
```javascript
createUserProfile(username, {
  theme: 'dark',
  notifications: true,
  avatar: null
});

updateUserProfile(username, { theme: 'light' });
```

### Data Export
```javascript
// Export individual user data
const data = exportUserData(username);
downloadFile(data, 'backup.json', 'application/json');
```

### Mining Statistics
```javascript
const stats = calculateMiningStats(username);
// Returns: {
//   totalMined: 0.0123,
//   transactionCount: 5,
//   averagePerTransaction: 0.00246,
//   lastMiningTime: '2024-01-15T10:30:00Z'
// }
```

### Form Validation
```javascript
const validation = validateField('email', 'user@example.com');
// Returns: { isValid: true/false, errors: [...] }
```

## 🔐 Admin Panel

Access the admin dashboard at `pages/admin.html`
- **Default password**: `admin123` (change in production!)
- **Features**:
  - View all registered users
  - Monitor total mining, deposits, and withdrawals
  - View system configuration
  - Export all data

## ⚙️ Configuration

Edit `src/js/config.js` to customize:

```javascript
// Mining Settings
MINING: {
  INCREMENT_PER_SECOND: 0.0001,  // ETH earned per second
  MIN_WITHDRAW: 30,               // Minimum withdrawal amount
}

// Session Settings
SESSION: {
  TIMEOUT_DURATION: 30 * 60 * 1000,     // 30 minutes
  WARNING_TIME: 5 * 60 * 1000,           // 5 minute warning
}

// Transaction Settings
TRANSACTION: {
  MAX_HISTORY: 100,  // Keep last 100 transactions
}
```

## 🎨 Styling

### Color Scheme
- Primary Dark: `#1b0036` (Deep Purple)
- Primary Medium: `#2a0052` (Medium Purple)
- Accent: `#00ffcc` (Bright Cyan)
- Error: `#ff4444` (Red)

### Responsive Breakpoints
- Mobile: ≤480px
- Tablet: 481px - 768px
- Desktop: 769px - 1023px
- Large Desktop: 1024px+

## 🔄 Data Flow

```
Registration
    ↓
Login with encrypted password
    ↓
Dashboard (with session management)
    ↓
Mining/Deposit/Withdraw
    ↓
Transaction recorded
    ↓
Balance updated
    ↓
Data synced across tabs
```

## 🐛 Troubleshooting

### Session expired unexpectedly
- Check `CONFIG.SESSION.TIMEOUT_DURATION` setting
- Mouse/keyboard activity should reset the timer

### Lost balance after refresh
- Data is stored in localStorage
- Check browser storage isn't full
- Disable private/incognito mode

### Admin panel won't open
- Verify correct admin password (default: `admin123`)
- Check browser console for errors

## 📝 License

This project is provided as-is for educational purposes.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📞 Support

For issues or questions, check the Error Log or consult the admin panel for system information.