const axios = require("axios");

const VALID_STACKS = ["backend", "frontend"];
const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];
const VALID_BACKEND_PACKAGES = [
  "cache", "controller", "cron_job", "db", "domain",
  "handler", "repository", "route", "service",
];
const VALID_FRONTEND_PACKAGES = [
  "api", "component", "hook", "page", "state", "style",
];
const VALID_SHARED_PACKAGES = ["auth", "config", "middleware", "utils"];

let _accessToken = null;
let _baseUrl = null;

function configure({ accessToken, baseUrl }) {
  _accessToken = accessToken;
  _baseUrl = baseUrl || "http://4.224.186.213";
}

async function Log(stack, level, pkg, message) {
  if (!VALID_STACKS.includes(stack)) {
    throw new Error(`Invalid stack: ${stack}`);
  }
  if (!VALID_LEVELS.includes(level)) {
    throw new Error(`Invalid level: ${level}`);
  }

  const allValid = [
    ...VALID_SHARED_PACKAGES,
    ...(stack === "backend" ? VALID_BACKEND_PACKAGES : VALID_FRONTEND_PACKAGES),
  ];
  if (!allValid.includes(pkg)) {
    throw new Error(`Invalid package: ${pkg} for stack: ${stack}`);
  }

  if (!_accessToken || !_baseUrl) {
    throw new Error("Logger not configured. Call configure() first.");
  }

  let sanitizedMessage = message;
  if (typeof sanitizedMessage === "string" && sanitizedMessage.length > 48) {
    sanitizedMessage = sanitizedMessage.substring(0, 45) + "...";
  }

  try {
    const response = await axios.post(
      `${_baseUrl}/evaluation-service/logs`,
      { stack, level, package: pkg, message: sanitizedMessage },
      {
        headers: {
          Authorization: `Bearer ${_accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (err) {
    const errMsg = err.response?.data?.message || JSON.stringify(err.response?.data) || err.message;
    process.stderr.write(`[LOGGER FAILURE] ${errMsg}\n`);
    throw err;
  }
}

module.exports = { Log, configure };
