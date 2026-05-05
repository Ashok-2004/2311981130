const express = require("express");
const router = express.Router();
const { Log } = require("../../logging_middleware/log");
const notificationController = require("../controllers/notificationController");

router.get("/", async (req, res, next) => {
  await Log("backend", "info", "route", `GET /notifications — query: ${JSON.stringify(req.query)}`);
  notificationController.getNotifications(req, res, next);
});

router.get("/top", async (req, res, next) => {
  await Log("backend", "info", "route", "GET /notifications/top — fetching priority notifications");
  notificationController.getTopNotifications(req, res, next);
});

module.exports = router;
