const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const express = require("express");
const cors = require("cors");
const config = require("./config");
const notificationRoutes = require("./routes/notificationRoutes");
const errorHandler = require("./middleware/errorHandler");
const { log } = require("./utils/logger");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/notifications", notificationRoutes);

app.post("/evaluation-service/logs", async (req, res) => {
  try {
    const { getAccessToken } = require("./utils/authClient");
    const token = await getAccessToken();
    const { Log, configure } = require("../../logging_middleware");
    configure({ accessToken: token, baseUrl: config.testServer.baseUrl });

    const { stack, level, package: pkg, message } = req.body;
    const result = await Log(stack, level, pkg, message);
    res.json(result);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
});

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use(errorHandler);

app.listen(config.port, async () => {
  await log("info", "config", `Notification backend started on port ${config.port}`);
});
