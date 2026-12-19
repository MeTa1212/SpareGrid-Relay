import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { section } from "../components/section.jsx";
import { code, money } from "../utils/format.js";
import { report } from "../config/actions.js";
import { Table } from "../components/Table.jsx";
import { Factory, QrCode } from "lucide-react";
import { Badge } from "../components/Badge.jsx";

function Machines({ match, open, link, search }) {
  const { home, machines, active } = useWorkspace();
  return section(
    home ? "Machine status" : "Registered machines",
    <Table
      compact
      heads="Machine|Machine ID|Compatible parts|Downtime cost|Status|Actions"
      rows={machines
        .filter((m) => match(m.name, code(m.id)))
        .map((m) => {
          const down = active.some((j) => j.m === m.id);
          return [
            <b className="inline-flex items-center gap-3">
              <span className="tile">
                <Factory />
              </span>
              {m.name}
            </b>,
            code(m.id),
            <button
              className="link"
              onClick={() => open("Verified compatibility", { item: m })}
            >
              {m.parts.length} verified
            </button>,
            money(m.rate) + "/hr",
            <Badge text={down ? "Down" : "Operational"} />,
            <div className="flex gap-2">
              <button
                title="Machine QR"
                onClick={() => open("Machine QR", { item: m })}
              >
                <QrCode />
                <span className="qr-label">QR code</span>
              </button>
              {!down && (
                <button onClick={() => open(report, { m: m.id })}>
                  Report
                </button>
              )}
            </div>,
          ];
        })}
    />,
    home ? link("Machines") : search,
  );
}
export { Machines };
