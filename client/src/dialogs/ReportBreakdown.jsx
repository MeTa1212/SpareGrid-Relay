import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { code } from "../utils/format.js";
import { report } from "../config/actions.js";
import { ScanLine } from "lucide-react";
import { Scan } from "../components/MachineQR.jsx";

function ReportBreakdown({ machine, form, setScan, scan, setMachine }) {
  const { machines, part } = useWorkspace();
  const m = machines.find(
    (a) =>
      code(a.id) === machine.trim().toUpperCase() ||
      a.name.toLowerCase() === machine.trim().toLowerCase(),
  );
  return form(
    "report",
    <>
      <button type="button" onClick={() => setScan(!scan)}>
        <ScanLine />
        {scan ? "Stop scanner" : "Scan QR code"}
      </button>
      {scan && (
        <Scan
          found={(s) => {
            setMachine(s);
            setScan(false);
          }}
        />
      )}
      <label>
        Machine ID or name
        <input
          required
          list="machines"
          placeholder="MC-001"
          value={machine}
          onChange={(e) => setMachine(e.target.value)}
        />
      </label>
      <datalist id="machines">
        {machines.map((a) => (
          <option key={a.id} value={code(a.id)}>
            {a.name}
          </option>
        ))}
      </datalist>
      {m ? (
        <>
          <b>{m.name}</b>
          <label>
            Required part
            <select key={m.id} name="p">
              {m.parts.map((i) => (
                <option key={i} value={i}>
                  {part(i)}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <p>Choose a registered machine.</p>
      )}
    </>,
    "Breakdown reported",
    { m: m?.id },
    "Emergencies",
    report,
  );
}
export { ReportBreakdown };
