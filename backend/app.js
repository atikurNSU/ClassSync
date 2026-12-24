const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { isDemo, blockSampleEdits, refreshSampleData } = require('./demo');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/class-schedule';

// The connection is shared by every request. If it fails, the next request tries again.
let connecting = null;
const connectToDatabase = () => {
  if (!connecting) {
    connecting = mongoose
      .connect(MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
      .catch((error) => {
        connecting = null;
        throw error;
      });
  }
  return connecting;
};

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running', demo: isDemo });
});

if (isDemo) {
  app.use('/api', blockSampleEdits);
}

app.use('/api', async (req, res, next) => {
  try {
    await connectToDatabase();
    if (isDemo) {
      await refreshSampleData();
    }
    next();
  } catch (error) {
    console.error('Database error:', error);
    res.status(503).json({ error: 'The database is not available right now. Please try again in a minute.' });
  }
});

// Routes
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/sections', require('./routes/sectionRoutes'));
app.use('/api/instructors', require('./routes/instructorRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/timeslots', require('./routes/timeslotRoutes'));
app.use('/api/schedule', require('./routes/scheduleRoutes'));

module.exports = { app, connectToDatabase };
