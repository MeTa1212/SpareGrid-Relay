import { Router } from "express";
import { pool, row } from "../db/network.js";
import { check } from "../lib/check.js";
import { sync } from "../services/inventory.js";
import { mutate } from "../services/actions.js";
import { visibleNetwork } from "../services/visibility.js";
export const network = Router();
network.all("/api/:action", async (req, res) => {
  const { role, id } = req.user,
    c = await pool.connect();
  try {
    await c.query("begin");
    const write = req.params.action !== "state";
    // Writers lock the network until every inventory and replenishment change commits.
    const d = (
      await c.query(
        "select data from network where id=$1" + (write ? " for update" : ""),
        [row],
      )
    ).rows[0].data;
    sync(d);
    let error;
    if (write) {
      check(req.method === "POST" && req.body);
      error = mutate(d, role, id, req.params.action, req.body);
      sync(d);
    }
    if (write)
      await c.query("update network set data=$1 where id=$2", [d, row]);
    await c.query("commit");
    if (error) return res.status(400).json({ error });
    res.set("Cache-Control", "no-store").json(visibleNetwork(d, role, id));
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
});
