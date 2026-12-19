export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export function seed() {
  const factories = [
    "Vidarbha Auto Components",
    "Neco Castings",
    "Orange Precision",
    "Deccan Forge",
    "Central Pumps",
    "Unity Steel",
    "Bharat Polymers",
    "Satpura Tools",
    "Nagpur Drives",
    "Prime Gears",
  ].map((name, i) => ({
    name,
    lat: (i < 5 ? 21.113 : 20.935) + (i % 5) * 0.006,
    lng: (i < 5 ? 78.998 : 79.01) + (i % 5) * 0.005,
  }));
  const hubs = [
    { name: "Hingna MIDC", lat: 21.124, lng: 79.021 },
    { name: "Wadi Industrial Park", lat: 21.155, lng: 78.967 },
    { name: "Butibori MIDC", lat: 20.939, lng: 79.004 },
  ];
  const suppliers = [
    "Axis Industrial",
    "Motion India",
    "Apex Controls",
    "SealTech",
    "Torque Systems",
  ];
  const parts = range(55, (i) => ({
    id: i,
    s: i % 5,
    name: [
      "Ball Bearing",
      "V-Belt",
      "Proximity Sensor",
      "Oil Seal",
      "Jaw Coupling",
      "Hydraulic Filter",
      "Contactor",
      "Roller Bearing",
      "Solenoid Valve",
      "Timing Belt",
      "Linear Guide",
    ][i % 11],
    sku:
      [
        "6205-ZZ",
        "B-42",
        "M18-PNP",
        "TC-3547",
        "L-095",
        "HF-210",
        "LC1D25",
        "30206",
        "VQ-20",
        "HTD-5M",
        "HGR20",
      ][i % 11] +
      "-" +
      (1 + Math.floor(i / 11)),
    price: 480 + i * 115,
    lead: 2 + (i % 8),
  }));
  const stock = hubs.flatMap((_, h) =>
    parts
      .filter((p) => (p.id + h) % 7 !== 6)
      .map((p) => ({
        h,
        p: p.id,
        qty: 2 + ((p.id * 5 + h) % 12),
        min: 3,
        bin:
          String.fromCharCode(65 + Math.floor(p.id / 10)) +
          "-" +
          String((p.id % 10) + 1).padStart(2, "0"),
      })),
  );
  const machines = range(30, (i) => ({
    id: i,
    f: i % 10,
    name: ["CNC Turning Center", "Hydraulic Press", "Conveyor Drive"][
      Math.floor(i / 10)
    ],
    rate: 12000 + i * 350,
    parts: [i % 11, (i + 1) % 11, i + 11, i + 25],
  }));
  const jobs = range(116, (i) => {
    let m = i % 30,
      h = i % 3,
      p = machines[m].parts[Math.floor(i / 30) % 4];
    if (!stock.some((x) => x.h === h && x.p === p)) h = (h + 1) % 3;
    let start = Date.now() - (1 + ((i * 13) % 60)) * 86400000 - i * 60000;
    return {
      id: i,
      m,
      f: m % 10,
      p,
      h,
      start,
      price: parts[p].price,
      status: "Restarted",
      collected: start + 1800000,
      end: start + (42 + (i % 65)) * 60000,
    };
  }).reverse();
  jobs.unshift({
    id: 116,
    m: 10,
    f: 0,
    p: 0,
    start: Date.now() - 720000,
    status: "Reported",
  });
  return {
    factories,
    hubs,
    suppliers,
    parts,
    stock,
    machines,
    jobs,
    requests: [],
  };
}
