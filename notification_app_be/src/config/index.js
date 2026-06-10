const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

module.exports = {
  port: process.env.PORT || 5000,
  testServer: {
    baseUrl: process.env.TEST_SERVER_BASE_URL || "http://4.224.186.213",
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    accessCode: process.env.ACCESS_CODE,
    email: process.env.EMAIL,
    rollNo: process.env.ROLL_NO,
    name: process.env.NAME,
  },
};
