import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { sum } from "../utils/format.js";
import { Table } from "../components/Table.jsx";

function HubAvailability({ map }) {
  const { hubs, compatible } = useWorkspace();
  return (
    <>
      {map}
      {section(
        "Hub availability",
        <Table
          heads="Location|Free units|Low stock lines"
          rows={hubs.map((h, i) => [
            h.name,
            sum(
              compatible.filter((x) => x.h === i),
              (x) => x.free,
            ),
            compatible.filter((x) => x.h === i && x.free < x.min).length,
          ])}
        />,
      )}
    </>
  );
}
export { HubAvailability };
