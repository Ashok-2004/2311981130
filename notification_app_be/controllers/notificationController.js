const { Log } = require("../../logging_middleware/log");
const notificationService = require("../services/notificationService");
const { getTopNotifications: prioritize } = require("../services/priorityService");

async function getNotifications(req, res, next) {
  try {
    const response = await notificationService.fetchNotifications();

    const notifications = Array.isArray(response)
      ? response
      : (response && Array.isArray(response.notifications))
        ? response.notifications
        : [];

    await Log("backend", "info", "controller", `Successfully fetched ${notifications.length} notifications`);

    res.status(200).json({
      success: true,
      data: notifications,
      count: notifications.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    await Log("backend", "error", "handler", `Error in getNotifications controller: ${error.message}`);
    next(error);
  }
}

async function getTopNotifications(req, res, next) {
  try {
    const response = await notificationService.fetchNotifications();

    const notifications = Array.isArray(response)
      ? response
      : (response && Array.isArray(response.notifications))
        ? response.notifications
        : [];

    const topNotifications = prioritize(notifications);

    await Log("backend", "info", "controller", `Returning top ${topNotifications.length} priority notifications`);

    res.status(200).json({
      success: true,
      data: topNotifications,
      count: topNotifications.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    await Log("backend", "error", "handler", `Error in getTopNotifications controller: ${error.message}`);
    next(error);
  }
}

module.exports = { getNotifications, getTopNotifications };
