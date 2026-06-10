const { Router } = require("express");
const controller = require("../controllers/notificationController");
const { log } = require("../utils/logger");

const router = Router();

router.use(async (req, _res, next) => {
  await log("debug", "route", `${req.method} ${req.originalUrl}`);
  next();
});

router.get("/", controller.getNotifications);
router.get("/priority", controller.getPriorityNotifications);

module.exports = router;
