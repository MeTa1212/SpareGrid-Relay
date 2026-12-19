import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { date } from "../utils/format.js";
import { Table } from "../components/Table.jsx";
import { Badge } from "../components/Badge.jsx";

function Replenishment({ run, link }) {
  const { requests, home, part, hubs, supplier } = useWorkspace();
  return section(
    "Stock requests",
    <Table
      heads="Part|Hub|Units|Requested|Status|Action"
      rows={requests
        .filter((r) => !home || !r.done)
        .map((r) => [
          part(r.p),
          hubs[r.h].name,
          r.qty,
          date(r.time),
          <Badge text={r.done ? "Delivered" : "Pending"} />,
          r.done ? (
            date(r.done)
          ) : supplier ? (
            <button
              onClick={() =>
                run("fulfil", { request: r.id }, "Stock received at hub")
              }
            >
              Fulfil request
            </button>
          ) : (
            "Awaiting supplier"
          ),
        ])}
    />,
    home && supplier ? link("Replenishment") : null,
  );
}
export { Replenishment };
