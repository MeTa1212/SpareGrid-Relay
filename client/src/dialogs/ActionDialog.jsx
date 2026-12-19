import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { register, report, product, allocate } from "../config/actions.js";
import { QRView } from "../components/MachineQR.jsx";
import { ReportBreakdown } from "./ReportBreakdown.jsx";
import { ReservePart } from "./ReservePart.jsx";

function ActionDialog({
  modal,
  page,
  run,
  busy,
  machine,
  setScan,
  scan,
  setMachine,
  sort,
  setSort,
  hubOptions,
}) {
  const { parts, part, id, hubs } = useWorkspace();
  const { title, item: x, job: j } = modal;
  function field(label, name, value, type = "text", min = 1) {
    return (
      <label>
        {label}
        <input
          required
          name={name}
          type={type}
          min={min}
          maxLength={65}
          defaultValue={value}
        />
      </label>
    );
  }
  function form(path, body, msg, extra = {}, dest = page, button = "Save") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.target),
            b = Object.fromEntries(fd);
          for (const k of ["p", "h", "rate", "qty", "min", "price", "lead"])
            if (k in b) b[k] = Number(b[k]);
          if (path === "machine") {
            b.parts = fd.getAll("parts").map(Number);
            b.verified = fd.has("verified");
          }
          run(path, { ...b, ...extra }, msg, dest);
        }}
      >
        {body}
        <button className="primary" disabled={busy}>
          {busy ? "Saving…" : button}
        </button>
      </form>
    );
  }
  switch (title) {
    case register:
      return form(
        "machine",
        <>
          {field("Machine name", "name")}
          {field("Downtime cost (₹/hour)", "rate", 12000, "number")}
          <b>Compatible spare parts</b>
          <div className="checks">
            {parts.map((p) => (
              <label key={p.id}>
                <input type="checkbox" name="parts" value={p.id} />
                {part(p.id)}
              </label>
            ))}
          </div>
          <label>
            <input type="checkbox" name="verified" required />I verified
            compatibility against the machine manual.
          </label>
        </>,
        "Machine registered",
        {},
        "Machines",
      );
    case "Verified compatibility":
      return x.parts.map((i) => <p key={i}>{part(i)}</p>);
    case "Machine QR":
      return <QRView m={x} />;
    case report:
      return (
        <ReportBreakdown
          machine={machine}
          form={form}
          setScan={setScan}
          scan={scan}
          setMachine={setMachine}
        />
      );
    case "Find available spares":
      return (
        <ReservePart
          j={j}
          sort={sort}
          setSort={setSort}
          busy={busy}
          run={run}
        />
      );
    case "Verify collection":
      return form(
        "verify",
        <>
          {field("Six-digit OTP", "otp")}
          <p>Compartment unlocking is simulated.</p>
        </>,
        "Compartment unlocked (simulation)",
        { job: j.id },
        page,
        "Verify and unlock",
      );
    case product:
    case "Edit product":
      return form(
        "product",
        <>
          {field("Product name", "name", x?.name)}
          {field("SKU", "sku", x?.sku)}
          {field("Price (₹)", "price", x?.price, "number")}
          {field("Lead time (days)", "lead", x?.lead, "number")}
        </>,
        "Catalogue updated",
        { p: x?.id },
      );
    case "Change compartment":
      return form(
        "bin",
        field("Compartment", "bin", x.bin),
        "Compartment updated",
        { h: id, p: x.p },
      );
    case allocate:
    case "Update stock":
      return form(
        "allocate",
        <>
          {x ? (
            <b>
              {part(x.p)} · {hubs[x.h].name}
            </b>
          ) : (
            <>
              <label>
                Product
                <select name="p">
                  {parts
                    .filter((p) => p.s === id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {part(p.id)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Hub<select name="h">{hubOptions}</select>
              </label>
              {field("Bin for new allocation", "bin")}
            </>
          )}
          {field("On hand units", "qty", x?.qty, "number", 0)}
          {field("Reorder threshold", "min", x?.min, "number")}
        </>,
        "Stock updated",
        x ? { p: x.p, h: x.h } : {},
      );
  }
}
export { ActionDialog };
