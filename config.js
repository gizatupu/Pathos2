"use strict";

/** Shared config for application; can be required many places. */

require("dotenv").config();

const SECRET_KEY = process.env.SECRET_KEY;
const PORT = +process.env.PORT;
const DATABASE_URL = process.env.DATABASE_URL;
const SLACK_TOKEN = process.env.SLACK_TOKEN;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

function getDatabaseUri() {
  return process.env.NODE_ENV === "test" ? "pathos_test" : DATABASE_URL;
}

const BCRYPT_WORK_FACTOR = process.env.NODE_ENV === "test" ? 1 : 12;

module.exports = {
  SECRET_KEY,
  PORT,
  BCRYPT_WORK_FACTOR,
  getDatabaseUri,
  SLACK_TOKEN,
  OPENAI_API_KEY,
};
