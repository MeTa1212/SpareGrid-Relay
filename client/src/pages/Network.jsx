import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { Table } from "../components/Table.jsx";

function Network() {
  const { factories, machines, active, suppliers, parts, pending } =
    useWorkspace();
  return (
    <>
      {section(
        "Factories",
        <Table
          heads="Factory|Machines|Active emergencies"
          rows={factories.map((f, i) => [
            f.name,
            machines.filter((m) => m.f === i).length,
            active.filter((j) => j.f === i).length,
          ])}
        />,
      )}
      {section(
        "Suppliers",
        <Table
          heads="Supplier|Products|Pending requests"
          rows={suppliers.map((s, i) => [
            s,
            parts.filter((p) => p.s === i).length,
            pending.filter((r) => parts[r.p].s === i).length,
          ])}
        />,
      )}
    </>
  );
}
export { Network };
