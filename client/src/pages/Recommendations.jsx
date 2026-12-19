import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { sum, money } from "../utils/format.js";
import { section } from "../components/section.jsx";
import { Table } from "../components/Table.jsx";

function Recommendations({ match, search }) {
  const { stock, parts, jobs, mac, hubs, part } = useWorkspace();
  const rows = stock.map((x) => {
    const p = parts[x.p],
      recent = jobs.filter(
        (j) => j.p === x.p && Date.now() - j.start < 5184000000,
      ),
      demand = recent.filter((j) => j.h === x.h && j.collected).length;
    const cost = recent.length
      ? sum(recent, (j) => mac(j.m).rate) / recent.length
      : 0;
    const target = Math.max(
      1,
      Math.ceil(
        ((demand + recent.length / hubs.length) * p.lead) / 60 + cost / 10000,
      ),
    );
    return {
      ...x,
      demand,
      cost,
      target,
      count: recent.length,
      surplus: x.free - target,
    };
  });
  return section(
    "Demand-based allocation",
    <>
      <p className="px-6 pb-5">
        60-day model · Target = (local collections + network failures per hub) ×
        lead days / 60 + average hourly loss / ₹10,000. Round up to at least
        one. Transfers use only surplus above target.
      </p>
      <Table
        heads="Product|Hub|Collected|Failures|Lead|Loss/hr|Free → Target|Recommendation"
        rows={rows
          .sort((a, b) => a.surplus - b.surplus)
          .map((x) => {
            let need = -x.surplus,
              plan = [];
            for (const source of rows.filter(
              (a) => a.p === x.p && a.surplus > 0 && a !== x,
            )) {
              if (need <= 0) break;
              const n = Math.min(source.surplus, need);
              source.surplus -= n;
              need -= n;
              plan.push(n + " from " + hubs[source.h].name);
            }
            if (need > 0) plan.push("Order " + need);
            return [
              part(x.p),
              hubs[x.h].name,
              x.demand,
              x.count,
              parts[x.p].lead + "d",
              money(x.cost),
              x.free + " → " + x.target,
              plan.join(", ") || "Covered",
            ];
          })
          .filter((r) => match(...r))}
      />
    </>,
    search,
  );
}
export { Recommendations };
