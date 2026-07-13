const { SLACK_TOKEN } = require("../config");

// Initialize slack SDK
const { WebClient } = require("@slack/web-api");
const slackClient = new WebClient(SLACK_TOKEN);

module.exports = slackClient;
