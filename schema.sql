-- Users Table
CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    slack_user_id VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Conversations Table
CREATE TABLE Conversations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES Users(id) ON DELETE CASCADE,
    slack_channel_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP
);

-- Messages Table
CREATE TABLE Messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES Conversations(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES Users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suggestions Table
CREATE TABLE Suggestions (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES Conversations(id) ON DELETE CASCADE,
    suggestion_1 TEXT,
    suggestion_2 TEXT,
    suggestion_3 TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indices for faster query performances
CREATE INDEX idx_users_slack_user_id ON Users(slack_user_id);
CREATE INDEX idx_conversations_user_id ON Conversations(user_id);
CREATE INDEX idx_suggestions_conversation_id ON Suggestions(conversation_id);
