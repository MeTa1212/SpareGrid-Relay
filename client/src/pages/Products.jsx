import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { money } from "../utils/format.js";
import { Table } from "../components/Table.jsx";

function Products({ match, open, search }) {
  const { parts, id } = useWorkspace();
  return section(
    "Product catalogue",
    <Table
      heads="Product|SKU|Price|Lead time|Manage"
      rows={parts
        .filter((p) => p.s === id && match(p.name, p.sku))
        .map((p) => [
          p.name,
          p.sku,
          money(p.price),
          p.lead + " days",
          <button onClick={() => open("Edit product", { item: p })}>
            Edit
          </button>,
        ])}
    />,
    search,
  );
}
export { Products };
