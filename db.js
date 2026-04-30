const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'task_manager',
  user: 'postgres',
  password: 'Admin26', // ganti sesuai password PostgreSQL kamu
});

module.exports = pool;
