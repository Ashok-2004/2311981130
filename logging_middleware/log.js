const axios = require("axios");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const LOG_ENDPOINT = "http://20.207.122.201/evaluation-service/logs";

const VALID_STACKS = ["backend", "frontend"];
const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];
const VALID_PACKAGES = {
  backend: ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service"],
  frontend: ["api", "component", "hook", "page", "state", "style"]
};

function validateParams(stack, level, pkg) {
  if (!VALID_STACKS.includes(stack)) {
    return { valid: false, error: `Invalid stack: "${stack}". Must be one of: ${VALID_STACKS.join(", ")}` };
  }
  if (!VALID_LEVELS.includes(level)) {
    return { valid: false, error: `Invalid level: "${level}". Must be one of: ${VALID_LEVELS.join(", ")}` };
  }
  if (!VALID_PACKAGES[stack].includes(pkg)) {
    return { valid: false, error: `Invalid package: "${pkg}" for stack "${stack}". Must be one of: ${VALID_PACKAGES[stack].join(", ")}` };
  }
  return { valid: true, error: null };
}

async function Log(stack, level, pkg, message) {
  const validation = validateParams(stack, level, pkg);

  if (!validation.valid) {
    try {
      await axios.post(LOG_ENDPOINT, {
        stack,
        level: "error",
        package: pkg,
        message: `Log validation error: ${validation.error} | Original message: ${message}`
      }, {
        headers: {
          Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        }
      });
    } catch (_) {}
    return;
  }

  try {
    await axios.post(LOG_ENDPOINT, {
      stack,
      level,
      package: pkg,
      message
    }, {
      headers: {
        Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      }
    });
  } catch (error) {}
}

module.exports = { Log };
