import mysql from "mysql2/promise";

let pool;

/**
 * Returns a shared MySQL connection pool configured from environment variables.
 */
export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "paha_crm2025",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 3000,
      allowPublicKeyRetrieval: true,
    });
  }
  return pool;
}
