import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import cron from 'node-cron';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import jobRoutes from './routes/jobs.js';
import applicationRoutes from './routes/applications.js';
import { jobSearchQueue } from './services/jobQueue.js';
import User from './models/User.js';
import fs from 'fs';

// Load environment variables
dotenv.config();

// Create uploads directory if it doesn't exist
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Initialize Express app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Queue status endpoint
app.get('/api/queue/status', async (req, res) => {
  try {
    const [searchWaiting, searchActive, applicationWaiting, applicationActive] = await Promise.all([
      jobSearchQueue.getWaitingCount(),
      jobSearchQueue.getActiveCount(),
      jobSearchQueue.getWaitingCount(),
      jobSearchQueue.getActiveCount()
    ]);

    res.json({
      success: true,
      queues: {
        jobSearch: { waiting: searchWaiting, active: searchActive },
        jobApplication: { waiting: applicationWaiting, active: applicationActive }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching queue status', error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Cron Jobs
// Run job search every 4 hours for users with auto-apply enabled
cron.schedule('0 */4 * * *', async () => {
  console.log('🕐 Running scheduled job search...');
  try {
    const users = await User.find({
      isActive: true,
      'preferences.autoApply': true,
      linkedinEmail: { $exists: true, $ne: '' }
    });

    console.log(`Found ${users.length} users with auto-apply enabled`);

    for (const user of users) {
      const searchParams = {
        keywords: user.preferences.jobTitles?.join(' OR ') || '',
        location: user.preferences.locations?.[0] || '',
        remote: user.preferences.remoteOnly || false,
        experienceLevel: user.preferences.experienceLevels?.[0] || '',
        employmentType: user.preferences.employmentTypes?.[0] || ''
      };

      await jobSearchQueue.add({
        userId: user._id,
        searchParams
      }, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000
        }
      });

      // Add delay between users to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 60000)); // 1 minute delay
    }

    console.log('✅ Scheduled job search completed');
  } catch (error) {
    console.error('❌ Scheduled job search error:', error);
  }
});

// Clean up old jobs every day at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('🧹 Cleaning up old jobs...');
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await Job.deleteMany({
      createdAt: { $lt: thirtyDaysAgo },
      isActive: false
    });

    console.log(`✅ Deleted ${result.deletedCount} old jobs`);
  } catch (error) {
    console.error('❌ Cleanup error:', error);
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║  🚀 LinkedIn Job Auto-Apply Server Running   ║
║  📡 Port: ${PORT}                              ║
║  🌍 Environment: ${process.env.NODE_ENV || 'development'}            ║
║  📅 Started: ${new Date().toLocaleString()}     ║
╚═══════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await jobSearchQueue.close();
  await jobApplicationQueue.close();
  process.exit(0);
});
