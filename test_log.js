const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const { Log } = require("./logging_middleware/log");

async function testLog() {
  process.stdout.write("Sending log to evaluation service... ");
  await Log("backend", "info", "route", "Testing log API");
  process.stdout.write("Log sent successfully!\n");

  process.stdout.write("Sending another log... ");
  await Log("backend", "info", "service", "Log middleware is working correctly");
  process.stdout.write("Log sent successfully!\n");

  process.stdout.write("\nAll logs sent. Logging middleware verified.\n");
}

testLog();
