import { randomUUID } from "node:crypto";
export function sync(d) {
  for (const j of d.jobs)
    if (
      j.expires <= Date.now() &&
      ["Reserved", "Unlocked"].includes(j.status)
    ) {
      Object.assign(j, {
        status: "Reported",
        nonce: null,
        h: null,
        expires: null,
      });
    }
  for (const x of d.stock) {
    x.free =
      x.qty -
      d.jobs.filter(
        (j) =>
          j.p === x.p &&
          j.h === x.h &&
          ["Reserved", "Unlocked"].includes(j.status),
      ).length;
    const r = d.requests.find((a) => a.h === x.h && a.p === x.p && !a.done);
    if (x.free < x.min) {
      if (r) r.qty = 2 * x.min - x.free;
      else
        d.requests.unshift({
          id: randomUUID(),
          p: x.p,
          h: x.h,
          qty: 2 * x.min - x.free,
          time: Date.now(),
        });
    } else if (r) d.requests.splice(d.requests.indexOf(r), 1);
  }
}
