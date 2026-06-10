const service = require("../services/notificationService");
const { log } = require("../utils/logger");

async function getNotifications(req, res) {
  const { limit, page, notification_type } = req.query;
  await log("info", "controller", `GET /notifications query=${JSON.stringify(req.query)}`);

  try {
    const notifications = await service.getAllNotifications({
      limit: limit ? parseInt(limit) : undefined,
      page: page ? parseInt(page) : undefined,
      notification_type,
    });

    await log("info", "controller", `Responding with ${notifications.length} notifications`);
    res.json({ notifications });
  } catch (err) {
    await log("error", "controller", `getNotifications failed: ${err.message}`);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
}

async function getPriorityNotifications(req, res) {
  const { n } = req.query;
  await log("info", "controller", `GET /notifications/priority n=${n}`);

  try {
    const limit = n ? parseInt(n) : 10;
    if (isNaN(limit) || limit < 1 || limit > 100) {
      await log("warn", "controller", `Invalid n value: ${n}`);
      return res.status(400).json({ error: "n must be a number between 1 and 100" });
    }

    const notifications = await service.getPriorityNotifications(limit);
    await log("info", "controller", `Responding with ${notifications.length} priority notifications`);
    res.json({ notifications, count: notifications.length });
  } catch (err) {
    await log("error", "controller", `getPriorityNotifications failed: ${err.message}`);
    res.status(500).json({ error: "Failed to fetch priority notifications" });
  }
}

module.exports = { getNotifications, getPriorityNotifications };
