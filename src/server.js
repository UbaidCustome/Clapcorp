require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5900;

const startServer = async () => {
  try {
    await connectDB();

    // Force binding to IPv4 + IPv6 both
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on IPv4:  http://127.0.0.1:${PORT}`);
    });

    app.listen(PORT, "::", () => {
      console.log(`Server running on IPv6:  http://[::1]:${PORT}`);
    });

  } catch (err) {
    console.error("Failed to start:", err.message);
  }
};

startServer();