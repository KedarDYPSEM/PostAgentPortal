const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();
app.set("trust proxy", 1);
const configuredOrigin = (process.env.CLIENT_URL || "https://manojmishrahpopbh.vercel.app").replace(/\/+$/, "");
const allowedOrigins = new Set([
  configuredOrigin,
  "https://manojmishrahpopbh.vercel.app",
  "https://localhost",
  "http://localhost",
  "http://localhost:3000",
  "capacitor://localhost",
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl) or whitelisted web/Capacitor origins
      if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "5mb" }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  })
);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/login", require("./routes/loginRoute"));
app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/admin", require("./routes/adminAuth"));
app.use("/api/admin/control", require("./routes/adminControl"));

app.use("/api/customers", require("./routes/customerRoutes"));
app.use("/api/collections", require("./routes/collectionRoutes"));
app.use("/api/import", require("./routes/importRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("DB Error:", err);
    process.exit(1);
  }
}

startServer();
