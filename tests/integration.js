import assert from "node:assert/strict";
import { pool } from "../server/db/connection.js";
import { seed } from "../server/db/seed.js";
const reset = async (d) =>
  pool.query(
    "insert into network values(2,$1) on conflict(id) do update set data=$1",
    [d],
  );
const d = seed();
d.stock.find((a) => a.p === 0 && a.h === 0).qty = 1;
await reset(d);
const tokens = {};
async function call(role, path, b, status = 200) {
  const r = await fetch("http://127.0.0.1:4174/api/" + path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + tokens[role],
    },
    body: JSON.stringify(b),
  });
  const data = await r.json();
  assert.equal(r.status, status, path + " " + data.error);
  return data;
}
await call("", "state", {}, 401);
await call(
  "",
  "login",
  { email: "factory@sparegrid.in", password: "wrong" },
  401,
);
for (const role of ["factory", "factory2", "supplier", "hub", "admin"])
  tokens[role] = (
    await call(role, "login", {
      email: role + "@sparegrid.in",
      password: process.env.DEMO_PASSWORD || "Grid@2026",
    })
  ).token;
await call("admin", "machine", {}, 403);
await call(
  "factory",
  "machine",
  { rate: -3, name: "A", parts: [0], verified: true },
  400,
);
await call("factory", "report", { m: 0, p: 33 }, 400);
await call("factory2", "machine", {
  rate: 200,
  name: "Press",
  parts: [0],
  verified: true,
});
await call("factory2", "report", { m: 30, p: 0 });
const jobs = [116, 117],
  roles = ["factory", "factory2"];
const race = await Promise.all(
  roles.map(async (role, i) =>
    fetch("http://127.0.0.1:4174/api/reserve", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + tokens[role],
      },
      body: JSON.stringify({ job: jobs[i], p: 0, h: 0 }),
    }),
  ),
);
assert.deepEqual(race.map((a) => a.status).sort(), [200, 409]);
const i = race.findIndex((a) => a.ok),
  job = jobs[i],
  role = roles[i];
let a = (await race[i].json()).jobs.find((j) => j.id === job);
assert.ok(a.otp);
assert.equal(
  (await call("hub", "state", {})).jobs.find((j) => j.id === job).otp,
  undefined,
);
await call("hub", "collect", { job }, 400);
await call("hub", "verify", { job, otp: "000000" }, 400);
const data = (await pool.query("select data from network where id=2")).rows[0]
  .data;
data.jobs.find((j) => j.id === job).expires = 1;
await reset(data);
await call("hub", "verify", { job, otp: a.otp }, 400);
a = (await call(role, "reserve", { job, p: 0, h: 0 })).jobs.find(
  (j) => j.id === job,
);
await call("hub", "verify", { job, otp: a.otp });
const out = await call("hub", "collect", { job });
assert.equal(out.stock.find((x) => x.p === 0).qty, 0);
await call("hub", "collect", { job }, 400);
const request = out.requests.find((r) => r.p === 0).id;
const replenished = await call("supplier", "fulfil", { request });
assert.equal(replenished.stock.find((x) => x.p === 0 && x.h === 0).qty, 6);
await call("supplier", "fulfil", { request }, 400);
assert.equal(
  (await call(role, "restart", { job })).jobs.find((j) => j.id === job).status,
  "Restarted",
);
const product = { name: "Test bearing", sku: "T-B", price: 800, lead: 3 };
await call("supplier", "product", product);
await call("supplier", "product", product, 400);
await call("supplier", "product", { ...product, p: 55, price: 999 });
await call(
  "supplier",
  "allocate",
  { p: 55, h: 0, bin: "A-01", qty: 5, min: 4 },
  400,
);
await call("supplier", "allocate", {
  p: 55,
  h: 0,
  bin: "Z-01",
  qty: 5,
  min: 4,
});
const inventory = await call("hub", "bin", { p: 55, h: 0, bin: "Z-02" });
assert.equal(inventory.stock.find((x) => x.p === 55).bin, "Z-02");
assert.equal(inventory.parts[55].price, 999);
await call("factory", "bin", { p: 55, h: 0, bin: "Z-03" }, 403);
await reset(seed());
console.log(
  "PASS product, pricing, allocation, occupied bin, compartment edit",
);

console.log(
  "PASS authentication, roles, validation, reporting, last-unit race, OTP privacy/expiry, collection, replenishment, restart",
);
