const axios = require("axios");
const config = require("../config");

let cachedToken = null;
let tokenExpiry = null;

async function getAccessToken() {
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const response = await axios.post(
    `${config.testServer.baseUrl}/evaluation-service/auth`,
    {
      email: config.testServer.email,
      name: config.testServer.name,
      rollNo: config.testServer.rollNo,
      accessCode: config.testServer.accessCode,
      clientID: config.testServer.clientId,
      clientSecret: config.testServer.clientSecret,
    }
  );

  cachedToken = response.data.access_token;
  const expiresIn = response.data.expires_in;
  tokenExpiry = typeof expiresIn === "number" && expiresIn > 1000000000
    ? expiresIn * 1000
    : Date.now() + 3600 * 1000;

  return cachedToken;
}

module.exports = { getAccessToken };
