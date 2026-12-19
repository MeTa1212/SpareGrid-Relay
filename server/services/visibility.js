import { otp } from "./otp.js";
export function visibleNetwork(d, role, id) {
  const owns = (p) => d.parts[p].s === id;
  d.jobs = d.jobs.filter(
    (j) =>
      role === "admin" ||
      (role === "factory"
        ? j.f === id
        : role === "hub"
          ? j.h === id
          : owns(j.p) && j.collected),
  );
  for (const j of d.jobs) {
    if (role === "factory" && j.nonce) j.otp = otp(j);
    delete j.nonce;
    delete j.tries;
  }
  if (role === "factory") d.machines = d.machines.filter((m) => m.f === id);
  if (role === "hub" || role === "supplier") {
    d.machines = [];
    d.stock = d.stock.filter((x) => (role === "hub" ? x.h === id : owns(x.p)));
  }
  d.requests = d.requests.filter(
    (r) =>
      role === "admin" ||
      (role === "hub" && r.h === id) ||
      (role === "supplier" && owns(r.p)),
  );
  return { ...d, role, id };
}
