const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // yeh options latest versions me optional hain, isliye hata bhi sakte ho,
      // yahan sirf base call hi kaafi hai
    });

    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1); // app band kar do agar DB connect na ho
  }
};

module.exports = connectDB;
