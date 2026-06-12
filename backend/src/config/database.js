const mongoose = require('mongoose');
const config = require('./config');

const connectDB = async () => {
  await mongoose.connect(config.MONGODB_URI);
  console.log('MongoDB connected:', config.MONGODB_URI);
};

module.exports = { connectDB };
