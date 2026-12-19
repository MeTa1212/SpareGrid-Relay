import { Workspace } from "./context/Workspace.js";
import { selectWorkspace } from "./utils/workspace.js";
import React, { useState, useRef, useEffect } from "react";
import { api } from "./api/client.js";
import { code } from "./utils/format.js";
import {
  Plus,
  TriangleAlert,
  Search,
  ArrowRight,
  Menu,
  MapPin,
  X,
  Check,
} from "lucide-react";
import { report, register, product, allocate } from "./config/actions.js";
import { roles } from "./config/navigation.js";
import { Login } from "./pages/Login.jsx";
import { Emergencies } from "./pages/Emergencies.jsx";
import { Orders } from "./pages/Orders.jsx";
import { Replenishment } from "./pages/Replenishment.jsx";
import { MapView } from "./components/HubMap.jsx";
import { Trend } from "./components/Charts.jsx";
import { Overview } from "./pages/Overview.jsx";
import { Machines } from "./pages/Machines.jsx";
import { Inventory } from "./pages/Inventory.jsx";
import { Products } from "./pages/Products.jsx";
import { Analytics } from "./pages/Analytics.jsx";
import { Network } from "./pages/Network.jsx";
import { HubAvailability } from "./pages/HubAvailability.jsx";
import { Recommendations } from "./pages/Recommendations.jsx";
import { Sidebar } from "./components/Sidebar.jsx";
import { ActionDialog } from "./dialogs/ActionDialog.jsx";

function App() {
  const [d, setNetwork] = useState(null),
    [page, setPage] = useState("Overview"),
    [modal, setModal] = useState(null),
    [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [busy, setBusy] = useState(false),
    [mobile, setMobile] = useState(false),
    [q, setQuery] = useState(""),
    [filter, setFilter] = useState(""),
    [machine, setMachine] = useState(""),
    [scan, setScan] = useState(false),
    [sort, setSort] = useState("Total cost");
  useEffect(() => {
    if (!modal && !mobile) return;
    const target = document.querySelector(modal ? ".dialog" : "nav");
    if (!target) return;
    const previous = document.activeElement;
    const controls = () =>
      Array.from(
        target.querySelectorAll(
          "button:not(:disabled),input:not(:disabled),select,a[href]",
        ),
      ).filter((el) => el.getClientRects().length);
    controls()[0]?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === "Escape") {
        if (modal) open();
        else setMobile(false);
      }
      if (e.key !== "Tab") return;
      const list = controls(),
        start = list[0],
        end = list.at(-1);
      if (e.shiftKey && document.activeElement === start) {
        e.preventDefault();
        end?.focus();
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault();
        start?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus({ preventScroll: true });
    };
  }, [mobile, modal]);
  const version = useRef(0);
  async function refresh() {
    const n = ++version.current;
    try {
      const data = await api("state");
      if (n === version.current) setNetwork(data);
    } catch (e) {
      if (!sessionStorage.token) setNetwork(null);
      setError(e.message);
    }
  }
  useEffect(() => {
    if (sessionStorage.token) refresh();
    const t = setInterval(() => {
      if (sessionStorage.token && !busy && !modal) refresh();
    }, 15000);
    return () => clearInterval(t);
  }, [!!modal, busy]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  if (!sessionStorage.token) return <Login enter={refresh} />;
  if (!d)
    return (
      <main className="login">
        {error || "Loading network…"}
        <button onClick={refresh}>Retry</button>
      </main>
    );
  const workspace = selectWorkspace(d, page);
  const { role, id, factory, supplier, home, org, hubs, orders } = workspace;
  function open(title, data = {}) {
    setModal(title ? { title, ...data } : null);
    setError("");
    setScan(false);
    setMachine(data.m !== undefined ? code(data.m) : "");
    setSort("Total cost");
  }
  function go(p) {
    setPage(p);
    setMobile(false);
    setQuery("");
    setFilter("");
    open();
    window.scrollTo(0, 0);
  }
  async function run(path, b, msg, dest = page) {
    setBusy(true);
    setError("");
    version.current++;
    try {
      const data = await api(path, b);
      setNetwork(data);
      go(dest);
      setToast(msg);
    } catch (e) {
      setError(e.message);
      await refresh();
    } finally {
      setBusy(false);
    }
  }
  const action = (label, Icon = Plus) => (
    <button
      className={"primary " + (label === report ? "emergency" : "")}
      onClick={() => open(label)}
    >
      <Icon />
      {label}
    </button>
  );
  const match = (...a) =>
    a.join(" ").toLowerCase().includes(q.trim().toLowerCase());
  const search = (
    <div className="search">
      <Search />
      <input
        placeholder="Search records"
        value={q}
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
  const link = (p) => (
    <button className="link" onClick={() => go(p)}>
      View all <ArrowRight />
    </button>
  );
  const emergencies = <Emergencies open={open} run={run} link={link} />;
  const history = <Orders match={match} search={search} />;
  const replenishment = <Replenishment run={run} link={link} />;
  const map = <MapView d={d} large={!home} open={() => go("Hub map")} />;
  const trend = <Trend orders={orders} />;
  const hubOptions = hubs.map((h, i) => (
    <option key={i} value={i}>
      {h.name}
    </option>
  ));
  function content() {
    switch (page) {
      case "Overview":
        return (
          <Overview
            trend={trend}
            replenishment={replenishment}
            emergencies={emergencies}
            history={history}
            map={map}
            match={match}
            open={open}
            link={link}
            search={search}
          />
        );
      case "Machines":
        return (
          <Machines match={match} open={open} link={link} search={search} />
        );
      case "Emergencies":
      case "Collections":
        return emergencies;
      case "History":
      case "Orders":
        return history;
      case "Inventory":
        return (
          <Inventory
            filter={filter}
            match={match}
            open={open}
            setFilter={setFilter}
            hubOptions={hubOptions}
            search={search}
          />
        );
      case "Products":
        return <Products match={match} open={open} search={search} />;
      case "Replenishment":
        return replenishment;
      case "Analytics":
        return <Analytics trend={trend} />;
      case "Network":
        return <Network />;
      case "Hub map":
        return <HubAvailability map={map} />;
      case "Recommendations":
        return <Recommendations match={match} search={search} />;
    }
  }
  return (
    <Workspace.Provider value={workspace}>
      <div className={"shell " + (mobile ? "show" : "")}>
        {mobile && <div className="shade" onClick={() => setMobile(false)} />}
        <Sidebar page={page} go={go} />{" "}
        <main>
          <div className="top">
            <button
              className="menu"
              aria-label="Navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              <Menu />
            </button>
            <b>SpareGrid</b>
            <span className="ml-auto live">
              <i />
              Network online
            </span>
            <span className="avatar">
              {org
                .split(" ")
                .slice(0, 2)
                .map((s) => s[0])
                .join("")}
            </span>
          </div>
          <div className="body">
            <div className="heading">
              <div>
                <h1 className="ts-title">
                  {home ? roles[role] + " overview" : page}
                </h1>
                <p>
                  <MapPin />
                  {org}
                  {role !== "admin" && " · "}
                  {factory && id < 5
                    ? "Hingna MIDC, "
                    : factory
                      ? "Butibori MIDC, "
                      : ""}
                  {role !== "admin" && "Nagpur"}
                  <span className="desktop-status">
                    <i />
                    Network online
                  </span>
                </p>
              </div>
              <div className="flex gap-3">
                {factory && (home || page === "Machines") && action(register)}
                {factory &&
                  (home || page === "Emergencies") &&
                  action(report, TriangleAlert)}
                {supplier && page === "Products" && action(product)}
                {supplier && page === "Inventory" && action(allocate)}
              </div>
            </div>
            {error && !modal && <p role="alert">{error}</p>}
            {content()}
          </div>
        </main>
        {modal && (
          <div
            className="overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) open();
            }}
          >
            <section
              className="panel dialog"
              role="dialog"
              aria-modal="true"
              aria-label={modal.title}
            >
              <header>
                <h2>{modal.title}</h2>
                <button aria-label="Close" onClick={() => open()}>
                  <X />
                </button>
              </header>
              <ActionDialog
                modal={modal}
                page={page}
                run={run}
                busy={busy}
                machine={machine}
                setScan={setScan}
                scan={scan}
                setMachine={setMachine}
                sort={sort}
                setSort={setSort}
                hubOptions={hubOptions}
              />
              {error && <p role="alert">{error}</p>}
            </section>
          </div>
        )}
        {toast && (
          <div className="toast">
            <Check />
            {toast}
          </div>
        )}
      </div>
    </Workspace.Provider>
  );
}
export { App };
