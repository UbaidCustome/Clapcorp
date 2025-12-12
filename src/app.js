import dotenv from 'dotenv';
import http from "http";

import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";

const PORT = process.env.PORT || 5900
console.log("PORT:", PORT);
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
const server = http.createServer(app);

app.get('/', (req, res) => {
  res.json({ message: 'ClapCorp API is running 🚀' });
});
app.use("/api/auth", authRoutes);
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
export default app;
