# 💰 GLITCH - Finance Tracking App

A comprehensive full-stack finance tracking application built with React Native (Expo) for the frontend and Express.js/Node.js for the backend. Track your income, expenses, and visualize your financial data with interactive charts.

## ✨ Features

### 📱 Frontend (React Native)
- **User Authentication**: Secure login and registration with JWT tokens
- **Dashboard**: Overview of current income, spending, and net worth
- **Transaction History**: View all transactions with filtering (All, Expenses, Income)
- **Interactive Charts**: Real-time financial data visualization with horizontal scrolling
- **Persistent Data**: Chart data survives app restarts
- **Modern UI**: Dark theme with green accents and smooth animations
- **Responsive Design**: Optimized for both iOS and Android

### 🖥️ Backend (Express.js)
- **RESTful API**: Complete API for user management and financial data
- **MongoDB Integration**: Robust database with Mongoose schemas
- **JWT Authentication**: Secure token-based authentication
- **Data Persistence**: All financial data stored and retrievable
- **Income Streams**: Support for multiple income sources
- **Categories**: Organized spending categories

### 📊 Key Features
- **Real-time Chart Updates**: Chart updates every 5 seconds with new data points
- **Auto-scroll Animation**: Smooth animation showing data progression on app start
- **Cross-platform**: Works seamlessly on iOS and Android
- **Offline-ready**: Frontend handles data persistence
- **Secure**: Environment variables and proper authentication

## 🛠️ Tech Stack

### Frontend
- **React Native** with Expo
- **TypeScript** for type safety
- **React Navigation** for routing
- **React Native SVG** for charts
- **AsyncStorage** for token storage

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcrypt** for password hashing
- **CORS** for cross-origin requests

### Development Tools
- **Expo CLI** for React Native development
- **TypeScript** for both frontend and backend
- **ESLint** for code linting
- **Git** for version control

## 📁 Project Structure

```
GLITCH/
├── app/                    # React Native Frontend
│   ├── (main)/            # Main app screens
│   │   ├── dashboard.tsx  # Dashboard screen
│   │   ├── history.tsx    # Transaction history
│   │   └── profile.tsx    # User profile
│   └── (auth)/            # Authentication screens
│       ├── login.tsx      # Login screen
│       └── register.tsx   # Registration screen
├── server/                # Express.js Backend
│   ├── src/
│   │   ├── models/       # MongoDB schemas
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth middleware
│   │   └── app.ts        # Express app setup
│   └── .env.example      # Environment template
├── components/           # Shared React components
├── lib/                  # Shared utilities and configs
└── README.md            # This file
```

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Expo CLI** (install globally: `npm install -g @expo/cli`)
- **Android Studio** (for Android development) or **Xcode** (for iOS development)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/glitch-finance-app.git
cd glitch-finance-app
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 3. Environment Setup

#### Backend Configuration
```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your configuration:
```env
# MongoDB connection URI (use your own database)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority&appName=ClusterName

# JWT secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server port
PORT=3001
```

#### Frontend Configuration
The frontend configuration is in `lib/apiConfig.ts`. Update the `BASE_URL` if needed:
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_LOCAL_IP:3001', // Replace with your computer's local IP
  // ... other config
};
```

### 4. Start MongoDB
Make sure MongoDB is running locally or your Atlas cluster is accessible.

### 5. Start the Backend Server
```bash
cd server
npm run dev
```

The server will start on `http://localhost:3001` (or your configured port).

### 6. Start the Frontend App
```bash
# In a new terminal, from the root directory
npx expo start
```

Follow the Expo CLI prompts to open on:
- **iOS Simulator**: Press `i`
- **Android Emulator**: Press `a`
- **Physical Device**: Scan QR code with Expo Go app
- **Web**: Press `w`

## 📡 API Documentation

### Authentication Endpoints
```
POST /api/auth/register  - User registration
POST /api/auth/login     - User login
POST /api/auth/logout    - User logout
POST /api/auth/refresh   - Refresh JWT token
```

### Financial Data Endpoints
```
GET  /api/spending       - Get user spending transactions
POST /api/spending       - Add new spending transaction
GET  /api/spending/recent - Get recent transactions

POST /api/income         - Add income transaction
GET  /api/income/transactions - Get income transactions

GET  /api/chart-data     - Get chart data points
POST /api/chart-data     - Save chart data point
DELETE /api/chart-data   - Clear all chart data

GET  /api/goals          - Get financial goals
POST /api/goals          - Save financial goals

GET  /api/categories     - Get spending categories
POST /api/categories     - Save spending categories
```

### Request/Response Format
All API endpoints return JSON with the following structure:
```json
{
  "success": boolean,
  "message": string,
  "data": object | array
}
```

## 🔧 Development

### Available Scripts

#### Root Directory
```bash
npm start          # Start Expo development server
npm run android    # Run on Android emulator
npm run ios        # Run on iOS simulator
npm run web        # Run in web browser
```

#### Server Directory
```bash
npm run dev        # Start development server with nodemon
npm run build      # Build for production
npm start          # Start production server
```

### Code Style
- **TypeScript**: Strict type checking enabled
- **ESLint**: Configured for React Native and Node.js
- **Prettier**: Code formatting (if configured)

### Testing
- **Frontend**: Use Expo Go for quick testing
- **Backend**: Use tools like Postman or Thunder Client for API testing
- **Database**: MongoDB Compass for database inspection

## 🚢 Deployment

### Backend Deployment
1. Choose a hosting platform (Heroku, Railway, DigitalOcean, etc.)
2. Set environment variables in your hosting platform
3. Deploy the `server/` directory
4. Ensure MongoDB is accessible from your deployment

### Frontend Deployment
1. Build for production: `npx expo build:android` or `npx expo build:ios`
2. Submit to app stores or use Expo Application Services
3. Update API URLs to point to your deployed backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write clear commit messages
- Test on both iOS and Android
- Update documentation for new features
- Ensure all dependencies are properly licensed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

If you have any questions or need help:

1. Check the [Issues](https://github.com/yourusername/glitch-finance-app/issues) page
2. Create a new issue with detailed information
3. Join our community discussions

## 🔄 Recent Updates

- ✅ **Real-time Chart Updates**: Chart data updates every 5 seconds
- ✅ **Persistent Chart Data**: All chart points saved to database
- ✅ **Auto-scroll Animation**: Smooth data progression on app start
- ✅ **Transaction History**: Organized with time-based sorting and filtering
- ✅ **Cross-platform UI**: Consistent experience on iOS and Android
- ✅ **Security Enhancements**: Proper environment variable handling

---

Built with ❤️ using React Native, Express.js, and MongoDB
