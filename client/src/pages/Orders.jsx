import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { date, money } from "../utils/format.js";
import { Table } from "../components/Table.jsx";
import { Badge } from "../components/Badge.jsx";

function Orders({ match, search }) {
  const { orders, part, factories, hubs } = useWorkspace();
  return section(
    "Collection history",
    <Table
      heads="Order|Factory|Product|Hub|Collected|Amount|Status"
      rows={orders
        .filter((j) =>
          match(j.id, part(j.p), factories[j.f].name, hubs[j.h].name),
        )
        .map((j) => [
          "#" + j.id,
          factories[j.f].name,
          part(j.p),
          hubs[j.h].name,
          date(j.collected),
          money(j.price),
          <Badge text={j.status} />,
        ])}
    />,
    search,
  );
}
export { Orders };
