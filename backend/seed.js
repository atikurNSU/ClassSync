const mongoose = require('mongoose');
require('dotenv').config();
const { restoreSampleData } = require('./sampleData');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/class-schedule';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    await restoreSampleData();
    await mongoose.connection.close();
    console.log('Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
