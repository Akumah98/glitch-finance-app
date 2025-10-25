import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import goalsRoutes from './routes/goals.routes';
import categoriesRoutes from './routes/categories.routes';
import spendingRoutes from './routes/spending.routes';
import incomeRoutes from './routes/income.routes';
import chartDataRoutes from './routes/chartData.routes';

const app = express();

// Enable CORS for all routes
app.use(cors({
  origin: '*', // In production, replace with your app's domain
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'GLITCH API is running',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        refresh: 'POST /api/auth/refresh'
      },
      goals: {
        get: 'GET /api/goals',
        save: 'POST /api/goals'
      },
      categories: {
        get: 'GET /api/categories',
        save: 'POST /api/categories'
      },
      spending: {
        add: 'POST /api/spending',
        get: 'GET /api/spending',
        recent: 'GET /api/spending/recent'
      },
      chartData: {
        get: 'GET /api/chart-data',
        add: 'POST /api/chart-data',
        clear: 'DELETE /api/chart-data'
      }
    }
  });
});

// Add API routes
app.use('/api/auth', authRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/spending', spendingRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/chart-data', chartDataRoutes);

// Handle 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint not found',
    path: req.path
  });
});

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI is not defined in .env file!");
  process.exit(1);
}

console.log('🔌 Attempting to connect to MongoDB...');
console.log(`🔗 Connection string: ${MONGODB_URI?.split('@').slice(-1)[0]}`);

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully!');
    
    // Ensure connection is established and db is available
    const db = mongoose.connection.db;
    if (!db) {
      console.error('❌ MongoDB database connection not established');
      return;
    }
    
    // Log all collections in the database
    db.listCollections().toArray()
      .then((collections: any[]) => {
        console.log('\n📂 Available collections:');
        if (collections.length === 0) {
          console.log('   No collections found!');
        } else {
          collections.forEach(collection => {
            console.log(`   - ${collection.name}`);
          });
        }
        
        // Check users collection specifically
        const usersCollection = db.collection('users');
        return usersCollection.countDocuments();
      })
      .then(count => {
        console.log(`\n👥 Total users in database: ${count}`);
        if (count > 0) {
          return db.collection('users').find({}).limit(3).toArray();
        }
        return [];
      })
      .then(users => {
        if (users && users.length > 0) {
          console.log('\n👤 Sample user data (first 3):');
          users.forEach((user, index) => {
            console.log(`   User ${index + 1}:`);
            console.log(`   - ID: ${user._id}`);
            console.log(`   - Email: ${user.email}`);
            console.log(`   - Name: ${user.firstName} ${user.lastName}`);
            console.log(`   - Created: ${user.createdAt}`);
            console.log('   --------------------');
          });
        }
      })
      .catch(err => {
        console.error('\n❌ Error checking database:', err);
      });
  })
  .catch(err => {
    console.error('\n❌ MongoDB connection error:', err);
    console.log('\nTroubleshooting tips for MongoDB Atlas:');
    console.log('1. Verify your Atlas cluster is active and accessible');
    console.log('2. Ensure the database user credentials are correct');
    console.log('3. Check IP whitelist in Atlas (allow access from anywhere: 0.0.0.0/0 for testing)');
    console.log('4. Confirm the user has read/write permissions on the database');
    console.log('5. Try connecting with MongoDB Compass using the same URI');
    process.exit(1);
  });

export default app;