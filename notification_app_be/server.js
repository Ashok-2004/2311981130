const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");
const { Log } = require("../logging_middleware/log");
const notificationRoutes = require("./routes/notificationRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/notifications", notificationRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/token", (_req, res) => {
  res.status(200).json({ token: process.env.ACCESS_TOKEN });
});

app.use(errorHandler);

app.listen(PORT, async () => {
  await Log("backend", "info", "route", `Server started successfully on port ${PORT}`);
});
