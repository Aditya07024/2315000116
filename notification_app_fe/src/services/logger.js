import axios from "axios";

const BASE_URL = process.env.REACT_APP_TEST_SERVER_BASE_URL || "http://4.224.186.213";

let _token = null;

export function setLoggerToken(token) {
  _token = token;
}

export async function Log(level, pkg, message) {
  if (!_token) return;

  const validLevels = ["debug", "info", "warn", "error", "fatal"];
  const validPackages = ["api", "component", "hook", "page", "state", "style", "auth", "config", "middleware", "utils"];

  if (!validLevels.includes(level) || !validPackages.includes(pkg)) return;

  let sanitizedMessage = message;
  if (typeof sanitizedMessage === "string" && sanitizedMessage.length > 48) {
    sanitizedMessage = sanitizedMessage.substring(0, 45) + "...";
  }

  try {
    await axios.post(
      `${BASE_URL}/evaluation-service/logs`,
      { stack: "frontend", level, package: pkg, message: sanitizedMessage },
      { headers: { Authorization: `Bearer ${_token}` } }
    );
  } catch (_) {}
}
