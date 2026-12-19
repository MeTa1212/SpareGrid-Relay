import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { distance, money } from "../utils/format.js";

function ReservePart({ j, sort, setSort, busy, run }) {
  const { stock, factories, id, hubs, parts, mac, part } = useWorkspace();
  const rows = stock
    .filter((a) => a.p === j.p && a.free > 0)
    .map((a) => {
      const km = distance(factories[id], hubs[a.h]),
        min = Math.ceil(10 + km * 2.5),
        total = parts[a.p].price + (min * mac(j.m).rate) / 60;
      return { ...a, km, min, total };
    })
    .sort((a, b) =>
      sort === "Availability"
        ? b.free - a.free
        : sort === "Distance"
          ? a.km - b.km
          : sort === "Collection time"
            ? a.min - b.min
            : a.total - b.total || b.free - a.free,
    );
  return (
    <>
      <h3>{part(j.p)}</h3>
      <p>
        Estimate includes {money(parts[j.p].price)} plus downtime. Straight-line
        distance at 24 km/h plus 10 min handling. Reservations expire in 15
        minutes.
      </p>
      <label>
        Rank by
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {["Total cost", "Availability", "Distance", "Collection time"].map(
            (k) => (
              <option key={k}>{k}</option>
            ),
          )}
        </select>
      </label>
      {!rows.length && "No compatible stock available."}
      {rows.map((a) => (
        <div key={a.h} className="option">
          <div>
            <b>
              {hubs[a.h].name} · {a.free} free
            </b>
            <p>
              {a.km.toFixed(1)} km · {a.min} min · {money(a.total)}
            </p>
          </div>
          <button
            className="primary"
            disabled={busy}
            onClick={() =>
              run(
                "reserve",
                { job: j.id, p: j.p, h: a.h },
                "Reserved for 15 minutes",
                "Emergencies",
              )
            }
          >
            Reserve
          </button>
        </div>
      ))}
    </>
  );
}
export { ReservePart };
