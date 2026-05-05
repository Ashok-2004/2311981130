import axios from "axios";

const LOG_ENDPOINT = "http://20.207.122.201/evaluation-service/logs";
const BACKEND_URL = "http://localhost:5000";

let cachedToken = null;

async function getToken() {
  if (cachedToken) return cachedToken;
  try {
    const response = await axios.get(`${BACKEND_URL}/token`);
    cachedToken = response.data?.token || null;
    return cachedToken;
  } catch (_) {
    return null;
  }
}

const VALID_PACKAGES = ["api", "component", "hook", "page", "state", "style"];
const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];

export async function Log(stack, level, pkg, message) {
  if (!VALID_LEVELS.includes(level)) return;
  if (stack === "frontend" && !VALID_PACKAGES.includes(pkg)) return;

  try {
    const token = await getToken();
    if (!token) return;

    await axios.post(LOG_ENDPOINT, {
      stack,
      level,
      package: pkg,
      message
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });
  } catch (_) {}
}
