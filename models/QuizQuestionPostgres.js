const { pgPool } = require('../db');

const createTable = async () => {
  await pgPool.query(`
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id SERIAL PRIMARY KEY,
      question_text TEXT,
      option_a TEXT,
      option_b TEXT,
      option_c TEXT,
      option_d TEXT,
      correct_answer CHAR(1)
    )
  `);
};

module.exports = { pgPool, createTable };
