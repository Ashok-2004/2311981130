import axios from "axios";
import { Log } from "../utils/log.js";

const API_BASE = "http://localhost:5000";

export async function fetchNotifications() {
  try {
    await Log("frontend", "info", "api", "Fetching all notifications from backend");
    const response = await axios.get(`${API_BASE}/notifications`);
    await Log("frontend", "info", "api", `Successfully fetched ${response.data?.count || 0} notifications`);
    return response.data;
  } catch (error) {
    const errorMsg = error.response
      ? `API error ${error.response.status}: ${JSON.stringify(error.response.data)}`
      : `Network error: ${error.message}`;
    await Log("frontend", "error", "api", `Failed to fetch notifications — ${errorMsg}`);
    throw error;
  }
}

export async function fetchTopNotifications() {
  try {
    await Log("frontend", "info", "api", "Fetching top priority notifications from backend");
    const response = await axios.get(`${API_BASE}/notifications/top`);
    await Log("frontend", "info", "api", `Successfully fetched ${response.data?.count || 0} top notifications`);
    return response.data;
  } catch (error) {
    const errorMsg = error.response
      ? `API error ${error.response.status}: ${JSON.stringify(error.response.data)}`
      : `Network error: ${error.message}`;
    await Log("frontend", "error", "api", `Failed to fetch top notifications — ${errorMsg}`);
    throw error;
  }
}
