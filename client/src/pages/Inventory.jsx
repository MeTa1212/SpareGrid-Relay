import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { money } from "../utils/format.js";
import { Table } from "../components/Table.jsx";
import { Badge } from "../components/Badge.jsx";

function Inventory({ filter, match, open, setFilter, hubOptions, search }) {
  const { compatible, part, hubs, parts, supplier, hub, suppliers } =
    useWorkspace();
  return section(
    "Stock by compartment",
    <Table
      heads="Product|Hub|Bin|Free / On hand|Minimum|Unit price|Status|Manage"
      rows={compatible
        .filter(
          (x) =>
            (filter === "" || x.h === +filter) &&
            match(part(x.p), x.bin, hubs[x.h].name),
        )
        .map((x) => [
          part(x.p),
          hubs[x.h].name,
          x.bin,
          x.free + " / " + x.qty,
          x.min,
          money(parts[x.p].price),
          <Badge text={x.free < x.min ? "Low stock" : "In stock"} />,
          supplier || hub ? (
            <button
              onClick={() =>
                open(hub ? "Change compartment" : "Update stock", { item: x })
              }
            >
              Edit
            </button>
          ) : (
            suppliers[parts[x.p].s]
          ),
        ])}
    />,
    <div className="flex gap-2">
      {!hub && (
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All hubs</option>
          {hubOptions}
        </select>
      )}
      {search}
    </div>,
  );
}
export { Inventory };
