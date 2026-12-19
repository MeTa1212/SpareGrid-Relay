import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { code, money, date } from "../utils/format.js";
import { section } from "../components/section.jsx";
import { TriangleAlert, ArrowRight, Check } from "lucide-react";
import { Badge } from "../components/Badge.jsx";

function Emergencies({ open, run, link }) {
  const { mac, stock, factories, part, hubs, factory, hub, active, home } =
    useWorkspace();
  function jobCard(j) {
    const elapsed = Math.max(0, Date.now() - j.start);
    const m = mac(j.m),
      x = stock.find((a) => a.p === j.p && a.h === j.h);
    return (
      <article key={j.id}>
        <div className="flex items-center gap-3">
          <span className="warn">
            <TriangleAlert />
          </span>
          <div className="grow">
            <h3>{m?.name || factories[j.f].name}</h3>
            <p>
              {code(j.m)} · #{j.id} · {date(j.start)}
            </p>
          </div>
          <Badge text={j.status} />
        </div>
        <div className="line">
          <span>Required part</span>
          <b>{part(j.p)}</b>
        </div>
        <div className="impact">
          <div>
            Downtime
            <strong>
              {Math.floor(elapsed / 60000)} <span>min</span>
            </strong>
          </div>
          {m && (
            <div>
              Estimated loss
              <strong>{money((elapsed * m.rate) / 3600000)}</strong>
            </div>
          )}
        </div>
        {x && (
          <div className="line">
            <span>{hubs[x.h].name}</span>
            <b>Bin {x.bin}</b>
          </div>
        )}
        {factory && j.otp && (
          <div className="line">
            <b>OTP {j.otp}</b>Expires {date(j.expires)}
          </div>
        )}
        {factory && j.status === "Reported" && (
          <button
            className="primary w-full"
            onClick={() => open("Find available spares", { job: j })}
          >
            Find spare part <ArrowRight />
          </button>
        )}
        {factory && j.status === "Collected" && (
          <button
            className="primary"
            onClick={() =>
              run("restart", { job: j.id }, "Production restarted")
            }
          >
            Confirm production restart
          </button>
        )}
        {hub &&
          (j.status === "Reserved" ? (
            <button
              className="primary"
              onClick={() => open("Verify collection", { job: j })}
            >
              Verify OTP
            </button>
          ) : (
            <button
              className="primary"
              onClick={() =>
                run("collect", { job: j.id }, "Collection recorded")
              }
            >
              Confirm collection
            </button>
          ))}
      </article>
    );
  }
  return section(
    <>
      {hub ? "Open collections" : "Active emergencies"} <em>{active.length}</em>
    </>,
    active.length ? (
      <div className={home ? "feed" : "cards"}>{active.map(jobCard)}</div>
    ) : (
      <article>
        <Check /> No open incidents
      </article>
    ),
    home ? link(hub ? "Collections" : "Emergencies") : null,
  );
}
export { Emergencies };
