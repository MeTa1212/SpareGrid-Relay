import { randomUUID } from "node:crypto";
import { otp } from "./otp.js";
import { check } from "../lib/check.js";
export function mutate(d, role, id, action, b) {
  const { parts, stock, machines, jobs, hubs, requests } = d;
  const permissions = {
    factory: ["machine", "report", "reserve", "restart"],
    supplier: ["product", "allocate", "fulfil"],
    hub: ["bin", "verify", "collect"],
    admin: [],
  };
  check(permissions[role].includes(action), "Access denied", 403);
  function number(k, min = 0, max = 10000000) {
    const v = b[k];
    check(Number.isInteger(v) && v >= min && v <= max);
    return v;
  }
  function str(k) {
    check(typeof b[k] === "string" && b[k].trim() && b[k].length <= 65);
    return b[k].trim();
  }
  const j = jobs.find((a) => a.id === b.job),
    p = parts[b.p],
    x = stock.find((a) => a.p === b.p && a.h === b.h);
  if (role === "factory") {
    if (action === "machine") {
      check(
        Array.isArray(b.parts) &&
          b.parts.length &&
          b.parts.every((i) => Number.isInteger(i) && parts[i]) &&
          b.verified === true,
        "Verify compatible parts",
      );
      machines.push({
        id: machines.length,
        name: str("name"),
        parts: [...new Set(b.parts)],
        rate: number("rate", 1),
        f: id,
      });
      return;
    }
    if (action === "report") {
      const m = machines[number("m")];
      check(
        m?.f === id && m.parts.includes(b.p),
        "Incompatible machine or part",
      );
      check(
        !jobs.some((a) => a.m === m.id && !a.end),
        "Machine already down",
        409,
      );
      jobs.unshift({
        id: jobs.length,
        f: id,
        m: m.id,
        p: b.p,
        status: "Reported",
        start: Date.now(),
      });
      return;
    }
    check(j?.f === id, "Unknown emergency");
    if (action === "reserve") {
      check(
        j.status === "Reported" && x?.free > 0 && j.p === x.p,
        "Reservation unavailable",
        409,
      );
      Object.assign(j, {
        h: x.h,
        price: p.price,
        status: "Reserved",
        expires: Date.now() + 900000,
        nonce: randomUUID(),
        tries: 0,
      });
      return;
    }
    if (action === "restart") {
      check(j.status === "Collected");
      Object.assign(j, { end: Date.now(), status: "Restarted" });
      return;
    }
  }
  if (role === "hub") {
    if (action === "bin") {
      const bin = str("bin").toUpperCase();
      check(
        !jobs.some((j) => j.h === id && j.p === b.p && j.status === "Unlocked"),
        "Close the current collection first",
      );
      check(
        x?.h === id &&
          !stock.some((a) => a !== x && a.h === id && a.bin === bin),
        "Invalid or occupied compartment",
      );
      x.bin = bin;
      return;
    }
    if (action === "verify") {
      check(
        j?.h === id && j.status === "Reserved",
        "Reservation expired or unavailable",
      );
      if (otp(j) !== b.otp) {
        if (++j.tries >= 5) j.expires = 1;
        return "Incorrect OTP";
      }
      j.status = "Unlocked";
      j.nonce = null;
      return;
    }
    if (action === "collect") {
      check(j?.h === id && j.status === "Unlocked", "Unlock required");
      stock.find((a) => a.p === j.p && a.h === id).qty--;
      Object.assign(j, { status: "Collected", collected: Date.now() });
      return;
    }
  }
  if (role === "supplier") {
    if (action === "product") {
      const sku = str("sku").toUpperCase();
      check(!parts.some((a) => a !== p && a.sku === sku), "SKU already exists");
      const fields = {
        name: str("name"),
        sku,
        price: number("price", 1),
        lead: number("lead", 1, 365),
      };
      if (b.p === undefined) parts.push({ ...fields, id: parts.length, s: id });
      else {
        check(p?.s === id);
        Object.assign(p, fields);
      }
      return;
    }
    if (action === "allocate") {
      check(p?.s === id && hubs[number("h")]);
      const qty = number("qty", 0, 100000),
        min = number("min", 1, 10000);
      if (x) {
        check(!b.bin, "Already allocated. Edit the existing inventory row.");
        check(qty >= x.qty - x.free, "Units already reserved");
        Object.assign(x, { qty, min });
      } else {
        const bin = str("bin").toUpperCase();
        check(
          !stock.some((a) => a.h === b.h && a.bin === bin),
          "Compartment occupied",
        );
        stock.push({ p: p.id, h: b.h, qty, min, bin });
      }
      return;
    }
    if (action === "fulfil") {
      const r = requests.find((a) => a.id === b.request && !a.done);
      check(r && parts[r.p].s === id, "Request closed");
      stock.find((a) => a.h === r.h && a.p === r.p).qty += r.qty;
      r.done = Date.now();
      return;
    }
  }
  check(false, "Access denied", 403);
}
