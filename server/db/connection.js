import "dotenv/config";
import Embedded from "embedded-postgres";
import pg from "pg";
import fs from "node:fs";
import crypto from "node:crypto";
const env = process.env;
if (env.RAILWAY_ENVIRONMENT_ID && (!env.DATABASE_URL || !env.JWT_SECRET)) {
  throw Error("Set DATABASE_URL and JWT_SECRET before starting on Railway.");
}
fs.mkdirSync(".local", { recursive: true });
export const random = () => crypto.randomBytes(32).toString("hex");
function key(path) {
  if (!fs.existsSync(path)) fs.writeFileSync(path, random(), { mode: 0o600 });
  return fs.readFileSync(path, "utf8");
}
export const secret = env.JWT_SECRET || key(".local/.pgjwt");
let owned;
let config = { connectionString: env.DATABASE_URL };
if (!env.DATABASE_URL) {
  config = {
    user: "postgres",
    password: key(".local/.pgpasslocal"),
    port: 55437,
    host: "127.0.0.1",
    database: "postgres",
  };
  const db = new Embedded({
    ...config,
    databaseDir: ".local/.pgdata",
    persistent: true,
    autoRehydrateSymlinks: true,
    authMethod: "password",
  });
  if (!fs.existsSync(".local/.pgdata/PG_VERSION")) await db.initialise();
  try {
    const client = new pg.Client(config);
    await client.connect();
    await client.end();
  } catch {
    await db.start();
    owned = db;
  }
}
export const pool = new pg.Pool(config);
await pool.query(
  "create table if not exists network (id integer primary key, data jsonb not null)",
);
console.log("Database ready");
export async function shutdown() {
  await pool.end();
  await owned?.stop();
}
