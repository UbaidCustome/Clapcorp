require("dotenv").config();
const express = require('express');
const dotenv = require('dotenv');
const http = require("http");

const cors = require('cors');
const authRoutes = require("./routes/authRoutes");
const PORT = process.env.PORT || 5000;
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
const server = http.createServer(app);

// Test route (health check)
app.get('/', (req, res) => {
  res.json({ message: 'ClapCorp API is running 🚀' });
});
app.use("/api/auth", authRoutes);
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Future me yahan routes add kareinge:
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/businesses', require('./routes/businessRoutes'));
// app.use('/api/users', require('./routes/userRoutes'));

module.exports = app;
