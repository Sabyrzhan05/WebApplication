const { Pool } = require('pg');

const USE_DB = 'postgres'; 

const pgPool = new Pool({
  user: 'postgres',      
  host: 'localhost',
  database: 'IctQuiz',
  password: 'ilyas2023',  
  port: 5432,
});

const connectDB = async () => {
  try {
    console.log('PostgreSQL connected successfully');
  } catch (err) {
    console.error('PostgreSQL connection error:', err);
  }
};

module.exports = { USE_DB, pgPool, connectDB };
