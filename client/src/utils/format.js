const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN"),
  code = (m) => "MC-" + String(m + 1).padStart(3, "0"),
  date = (t) =>
    new Date(t).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  sum = (a, f) => a.reduce((s, v) => s + f(v), 0);
const distance = (a, b) =>
  Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 104);

export { money, code, date, sum, distance };
