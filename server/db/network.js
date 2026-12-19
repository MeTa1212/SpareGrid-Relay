import { pool } from "./connection.js";
import { seed } from "./seed.js";
import { sync } from "../services/inventory.js";
const env = process.env,
  row = env.TEST_DB === "yes" ? 2 : 1;
if (!env.DATABASE_URL || env.SEED === "true" || row === 2) {
  const initial = seed();
  sync(initial);
  await pool.query("insert into network values($1,$2) on conflict do nothing", [
    row,
    initial,
  ]);
}
if (!(await pool.query("select id from network where id=$1", [row])).rowCount)
  throw Error("Empty database. Set SEED=true for first launch.");
export { pool, row };
