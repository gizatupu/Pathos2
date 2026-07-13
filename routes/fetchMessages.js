const express = require("express");
const router = new express.Router();
const { slackClient } = require("../helper/slackSdk");
const { OPENAI_ENDPOINT, OPENAI_KEY } = require("../helper/openAi");

// Endpoint to Fetch Active Chats

router.get("/fetchMessages", async (req, res) => {
  const channels = await slackClient.conversations.list();
  const allSuggestions = [];

  for (let channel of channels.channels) {
    // Get the last two messages for each channel
    const history = await slackClient.conversations.history({
      channel: channel.id,
      limit: 2,
    });

    // Store these messages in the database
    for (let msg of history.messages) {
      /****************
       * Store msg.text, msg.user, and channel details into the database
       * >>>>>>>>>>>>>
       ***************/

      // ==============================
      // Check if user exists in the Users table or insert it if it doesn't
      // ==============================

      let userId;

      const userResult = await db.query(
        "SELECT id FROM Users WHERE slack_user_id = $1",
        [msg.user]
      );
      if (userResult.rows.length) {
        userId = userResult.rows[0].id;
      } else {
        // Insert user if it doesn't exist
        const insertUserResult = await db.query(
          "INSERT INTO Users (slack_user_id, username) VALUES ($1, $2) RETURNING id",
          [msg.user, "USERNAME_FROM_SLACK_API"] // TODO: Note: need to get the actual username from the Slack API
        );
        userId = insertUserResult.rows[0].id;
      }

      // ==============================
      // Check if conversation exists or insert it
      // ==============================

      let conversationId;

      // Check if conversation exists
      const conversationResult = await db.query(
        "SELECT id FROM Conversations WHERE slack_channel_id = $1",
        [channel]
      );
      if (conversationResult.rows.length) {
        conversationId = conversationResult.rows[0].id;
      } else {
        // Insert conversation if it doesn't exist
        const insertConversationResult = await db.query(
          "INSERT INTO Conversations (user_id, slack_channel_id) VALUES ($1, $2) RETURNING id",
          [userId, channel]
        );
        conversationId = insertConversationResult.rows[0].id;
      }

      // ==============================
      // Insert the message into the Messages table
      // ==============================

      await db.query(
        "INSERT INTO Messages (conversation_id, user_id, content) VALUES ($1, $2, $3)",
        [conversationId, userId, msg.text]
      );
    }

    // ===========================================
    // Start of Suggestion functionality

    // gather the context for suggestions
    const context = history.messages.map((m) => m.text).join(" ");
  }

  // Use the gathered context to make a request to the OpenAI API and get the suggestions
  const response = await axios.post(
    OPENAI_ENDPOINT,
    {
      prompt: context,
      max_tokens: 50,
      n: 3,
    },
    {
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );
  const suggestions = response.data.choices.map((choice) => choice.text);

  // Store these suggestions into the database
  for (let suggestion of suggestions) {
    // Insert the suggestion into database table
    await db.query(
      "INSERT INTO Suggestions (conversation_id, content) VALUES ($1, $2)",
      [conversationId, suggestion]
    );

    allSuggestions.push({
      channel: channel.id,
      suggestions: suggestions,
    });
  }

  res.send({ success: true, allSuggestions });
});

module.exports = router;
