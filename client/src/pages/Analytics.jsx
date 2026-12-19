import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { money, sum } from "../utils/format.js";
import { Table } from "../components/Table.jsx";

function Analytics({ trend }) {
  const { parts, admin, id, orders, part } = useWorkspace();
  return (
    <>
      {trend}
      {section(
        "Consumption by product",
        <Table
          heads="Product|Units|Revenue"
          rows={parts
            .filter((p) => admin || p.s === id)
            .map((p) => {
              const a = orders.filter((j) => j.p === p.id);
              return [part(p.id), a.length, money(sum(a, (j) => j.price))];
            })}
        />,
      )}
    </>
  );
}
export { Analytics };
