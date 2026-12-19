export function selectWorkspace(d, page) {
  const {
    role,
    id,
    machines,
    parts,
    stock,
    jobs,
    hubs,
    factories,
    suppliers,
    requests,
  } = d;
  const factory = role === "factory",
    admin = role === "admin",
    supplier = role === "supplier",
    hub = role === "hub",
    home = page === "Overview";
  const org = factory
    ? factories[id].name
    : supplier
      ? suppliers[id]
      : hub
        ? hubs[id].name
        : "Nagpur MIDC";
  const active = jobs.filter((j) => !j.end && (!hub || !j.collected)),
    orders = jobs.filter((j) => j.collected),
    pending = requests.filter((r) => !r.done);
  const mac = (i) => machines.find((m) => m.id === i),
    part = (i) => parts[i].name + " · " + parts[i].sku;
  const compatible = stock.filter(
    (x) => !factory || machines.some((m) => m.parts.includes(x.p)),
  );
  return {
    role,
    id,
    machines,
    parts,
    stock,
    jobs,
    hubs,
    factories,
    suppliers,
    requests,
    factory,
    admin,
    supplier,
    hub,
    home,
    org,
    active,
    orders,
    pending,
    mac,
    part,
    compatible,
  };
}
