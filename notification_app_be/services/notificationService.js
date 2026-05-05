const axios = require("axios");
const { Log } = require("../../logging_middleware/log");

const NOTIFICATION_API = "http://20.207.122.201/evaluation-service/notifications";

async function fetchNotifications() {
  try {
    await Log("backend", "info", "service", `Fetching notifications from external API: ${NOTIFICATION_API}`);

    const response = await axios.get(NOTIFICATION_API, {
      headers: {
        Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      timeout: 10000
    });

    await Log("backend", "info", "service", `Successfully fetched notifications from external API — status: ${response.status}`);

    return response.data;
  } catch (error) {
    const errorMessage = error.response
      ? `API responded with status ${error.response.status}: ${JSON.stringify(error.response.data)}`
      : `Network error: ${error.message}`;

    await Log("backend", "error", "service", `Failed to fetch notifications — ${errorMessage}`);

    throw new Error(`Failed to fetch notifications from external service: ${errorMessage}`);
  }
}

module.exports = { fetchNotifications };
