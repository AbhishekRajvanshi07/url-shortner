const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: true
});

pool.on("error", (err) => {
  console.error("Unexpected PG Error:", err);
  process.exit(1);
});

module.exports = pool;
