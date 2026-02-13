require("dotenv").config();
const express = require("express");

require("./config/db");
require("./config/redis");

const initDB = require("./config/initDb");

const app = express();
app.use(express.json());

const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use(limiter); // ✅ Move here

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const urlRoutes = require("./routes/urlRoutes");
app.use("/api/url", urlRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Backend running 🚀" });
});

const { redirectUrl } = require("./controllers/urlController");
app.get("/:shortCode", redirectUrl);

const PORT = process.env.PORT || 5001;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await initDB();
});
