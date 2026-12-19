import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { sum, money } from "../utils/format.js";
import {
  Factory,
  Boxes,
  Truck,
  TriangleAlert,
  IndianRupee,
  PackageCheck,
} from "lucide-react";
import { Metric } from "../components/Charts.jsx";
import { Machines } from "./Machines.jsx";

function Overview({
  trend,
  replenishment,
  emergencies,
  history,
  map,
  match,
  open,
  link,
  search,
}) {
  const {
    compatible,
    mac,
    jobs,
    factory,
    admin,
    machines,
    active,
    supplier,
    parts,
    id,
    stock,
    pending,
    hub,
    orders,
  } = useWorkspace();
  const available = sum(compatible, (x) => x.free),
    low = compatible.filter((x) => x.free < x.min).length;
  const saving = (j) =>
    Math.max(0, 4 - (j.end - j.start) / 3600000) * mac(j.m).rate;
  const weekly = (field, f) =>
    Array.from({ length: 10 }, (_, i) =>
      sum(
        jobs.filter(
          (j) => Math.floor((Date.now() - j[field]) / 604800000) === 9 - i,
        ),
        f,
      ),
    );
  const green = "#00966d",
    orange = "#dc602b",
    blue = "#295c60",
    teal = "#13776b";
  const metrics = [
    factory || admin
      ? [
          Factory,
          "Total machines",
          machines.length,
          machines.length - active.length + " operational",
          blue,
        ]
      : [
          Boxes,
          "Product lines",
          supplier ? parts.filter((p) => p.s === id).length : stock.length,
          "Across allocated stock",
          blue,
        ],
    supplier
      ? [Truck, "Replenishments", pending.length, "Awaiting fulfilment", orange]
      : [
          TriangleAlert,
          hub ? "Open collections" : "Active emergencies",
          active.length,
          active.length ? "Requires attention" : "All clear",
          orange,
          weekly("start", () => 1),
        ],
    [Boxes, "Available spares", available, low + " below threshold", teal],
    factory || admin
      ? [
          IndianRupee,
          "Estimated savings",
          money(
            sum(
              jobs.filter((j) => j.end),
              saving,
            ),
          ),
          "vs. 4 hours per outage",
          green,
          weekly("end", saving),
        ]
      : supplier
        ? [
            IndianRupee,
            "Revenue",
            money(sum(orders, (j) => j.price)),
            orders.length + " orders",
            green,
            weekly("collected", (j) => j.price),
          ]
        : [
            PackageCheck,
            "Collections",
            orders.length,
            "Completed",
            green,
            weekly("collected", () => 1),
          ],
  ];
  return (
    <>
      <div className="metrics panel">
        {metrics.map((item) => (
          <Metric key={item[1]} item={item} />
        ))}
      </div>
      {supplier ? (
        <>
          {trend}
          {replenishment}
        </>
      ) : hub ? (
        <>
          {emergencies}
          {replenishment}
          {history}
        </>
      ) : (
        <>
          <div className="split">
            {emergencies}
            {map}
          </div>
          {factory ? (
            <Machines match={match} open={open} link={link} search={search} />
          ) : (
            trend
          )}
        </>
      )}
    </>
  );
}
export { Overview };
