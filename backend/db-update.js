const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function run() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS quiz_attempt_answers (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          attempt_id UUID NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
          question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
          selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
          is_correct BOOLEAN NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table quiz_attempt_answers created successfully!");
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

run();
