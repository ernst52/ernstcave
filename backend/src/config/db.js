import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;
// What is Pool? Instead of opening a new connection every request, a pool keeps connections ready and reuses them.

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

export default pool;