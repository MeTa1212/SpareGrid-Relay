import { useWorkspace } from "../context/Workspace.js";
import React from "react";
import { nav, icons, pages, roles } from "../config/navigation.js";
import { Logo } from "./Logo.jsx";
import { HardHat, LogOut } from "lucide-react";

function Sidebar({ page, go }) {
  const { role, factory, pending, active, org } = useWorkspace();
  return (
    <nav aria-label="Workspace">
      <Logo />
      <small>WORKSPACE</small>
      {nav[role].map((p, i) => {
        const Icon = icons[pages.indexOf(p)];
        return (
          <React.Fragment key={p}>
            {i === 3 && <small>{factory ? "NETWORK" : "OPERATIONS"}</small>}
            <button
              aria-current={page === p ? "page" : undefined}
              className={page === p ? "selected" : ""}
              onClick={() => go(p)}
            >
              <Icon />
              {p}
              {["Emergencies", "Collections", "Replenishment"].includes(p) && (
                <em aria-hidden="true">
                  {p === "Replenishment" ? pending.length : active.length}
                </em>
              )}
            </button>
          </React.Fragment>
        );
      })}
      <div className="mt-auto account">
        <div className="identity">
          <span>
            <HardHat />
          </span>
          <div>
            <b>{org}</b>
            <p>{roles[role]} account</p>
          </div>
        </div>
        <button
          onClick={() => {
            sessionStorage.clear();
            location.reload();
          }}
        >
          <LogOut />
          Sign out
        </button>
      </div>
    </nav>
  );
}
export { Sidebar };
