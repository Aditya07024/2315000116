const { Log, configure } = require("../../../logging_middleware");
const { getAccessToken } = require("./authClient");
const config = require("../config");

let initialized = false;

async function ensureInitialized() {
  if (initialized) return;
  const token = await getAccessToken();
  configure({ accessToken: token, baseUrl: config.testServer.baseUrl });
  initialized = true;
}

async function log(level, pkg, message) {
  try {
    await ensureInitialized();
    await Log("backend", level, pkg, message);
  } catch (_) {}
}

module.exports = { log };
