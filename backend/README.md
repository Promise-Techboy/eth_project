# ETH Miner Backend

A Node.js/Express backend API for the ETH Miner project with MongoDB database.

## Features

- **User Authentication**: JWT-based registration and login with bcrypt password hashing
- **User Profiles**: Avatar management, theme preferences, notifications
- **Mining System**: Mining sessions, stats tracking, leaderboard
- **Transactions**: Deposit and withdrawal processing with transaction history
- **Referral System**: Referral codes, bonus tracking, claim functionality
- **Admin Panel**: User management, analytics, transaction monitoring

## Prerequisites

- Node.js 16+
- MongoDB (local or Atlas)

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment:
   ```bash
   copy .env.example .env
   ```
   
   Edit `.env` with your settings (especially MongoDB URI and JWT secret)

4. Start MongoDB (if running locally)

5. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/verify` | Verify token |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile` | Get user profile |
| PUT | `/api/user/profile` | Update profile |
| GET | `/api/user/avatar/:username` | Get user avatar |
| POST | `/api/user/claim-referral-bonus` | Claim referral bonus |
| GET | `/api/user/referrals` | Get user referrals |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transaction/deposit-address` | Get deposit address |
| POST | `/api/transaction/deposit` | Process deposit |
| POST | `/api/transaction/withdraw` | Process withdrawal |
| GET | `/api/transaction/history` | Get transaction history |
| GET | `/api/transaction/:id` | Get transaction details |

### Mining
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/mining/start` | Start mining session |
| POST | `/api/mining/stop` | Stop mining session |
| GET | `/api/mining/stats` | Get mining stats |
| GET | `/api/mining/leaderboard` | Get top miners |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Get platform stats |
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/users/:id` | Get user details |
| PUT | `/api/admin/users/:id` | Update user |
| DELETE | `/api/admin/users/:id` | Deactivate user |
| GET | `/api/admin/transactions` | List all transactions |

## Environment Variables

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ethminer
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin@1134softdev
MINING_INCREMENT=0.0001
MIN_DEPOSIT=0.5
MAX_DEPOSIT=100
MIN_WITHDRAWAL=30
DEPOSIT_ADDRESS=0xd839918308157c912D51085A9eF87F5f3df82a77
```

## Security Features

- JWT authentication
- Bcrypt password hashing
- Rate limiting
- Helmet HTTP security
- Input validation
- CORS configuration

## Project Structure

```
backend/
├── middleware/
│   ├── auth.js         # Authentication middleware
│   └── validation.js   # Input validation
├── models/
│   ├── User.js         # User model
│   └── Transaction.js  # Transaction model
├── routes/
│   ├── auth.js         # Auth routes
│   ├── user.js         # User routes
│   ├── transaction.js  # Transaction routes
│   ├── mining.js       # Mining routes
│   └── admin.js        # Admin routes
├── .env.example        # Environment template
├── package.json        # Dependencies
└── server.js           # Entry point
```