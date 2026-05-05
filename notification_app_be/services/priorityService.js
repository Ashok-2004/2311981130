const { Log } = require("../../logging_middleware/log");

const PRIORITY_WEIGHTS = {
  placement: 3,
  result: 2,
  event: 1
};

const TOP_COUNT = 10;

function getPriorityWeight(type) {
  if (!type) return 0;
  return PRIORITY_WEIGHTS[type.toLowerCase()] || 0;
}

function getTopNotifications(notifications) {
  if (!Array.isArray(notifications)) {
    Log("backend", "warn", "service", "getTopNotifications received non-array input, returning empty array");
    return [];
  }

  if (notifications.length === 0) {
    Log("backend", "info", "service", "getTopNotifications received empty notifications array");
    return [];
  }

  const sorted = [...notifications].sort((a, b) => {
    const weightA = getPriorityWeight(a.type || a.Type);
    const weightB = getPriorityWeight(b.type || b.Type);

    if (weightB !== weightA) {
      return weightB - weightA;
    }

    const timeA = new Date(a.timestamp || a.Timestamp || a.createdAt || 0).getTime();
    const timeB = new Date(b.timestamp || b.Timestamp || b.createdAt || 0).getTime();

    return timeB - timeA;
  });

  Log("backend", "info", "service", `Priority sorted ${notifications.length} notifications, returning top ${TOP_COUNT}`);

  return sorted.slice(0, TOP_COUNT);
}

module.exports = { getTopNotifications };
