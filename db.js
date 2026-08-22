import pg from "pg";

const { Pool } = pg;

const db = new Pool({
    user: "almaz",
    host: "localhost",
    database: "job_tracker",
    password: "",
    port: 5432,
});

export default db;