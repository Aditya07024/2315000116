const { getAccessToken } = require("../utils/authClient");
const repo = require("../repositories/notificationRepository");
const { log } = require("../utils/logger");

async function getAllNotifications({ limit, page, notification_type }) {
  await log("info", "service", `getAllNotifications called limit=${limit} page=${page} type=${notification_type}`);

  const token = await getAccessToken();
  const notifications = await repo.fetchNotifications(token, {
    limit,
    page,
    notification_type,
  });

  await log("info", "service", `Returning ${notifications.length} notifications to controller`);
  return notifications;
}

async function getPriorityNotifications(n) {
  await log("info", "service", `getPriorityNotifications called n=${n}`);

  const token = await getAccessToken();
  const top = await repo.buildPriorityInbox(token);
  const result = top.slice(0, n || 10);

  await log("info", "service", `Returning ${result.length} priority notifications`);
  return result;
}

module.exports = { getAllNotifications, getPriorityNotifications };
