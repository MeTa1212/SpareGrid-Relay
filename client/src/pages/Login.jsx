import React, { useState } from "react";
import { api } from "../api/client.js";
import { roles } from "../config/navigation.js";
import { Logo } from "../components/Logo.jsx";
import { Bearing } from "../components/Bearing.jsx";
import Squares from "../components/reactbits/Squares.jsx";
import {
  ArrowRight,
  Factory,
  Warehouse,
  Truck,
  ShieldCheck,
  Eye,
  EyeOff,
  MapPin,
} from "lucide-react";
const icons = {
  factory: Factory,
  supplier: Truck,
  hub: Warehouse,
  admin: ShieldCheck,
};
export function Login({ enter }) {
  const [email, setEmail] = useState("factory@sparegrid.in"),
    [password, setPassword] = useState("Grid@2026"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [visible, setVisible] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      sessionStorage.token = (await api("login", { email, password })).token;
      await enter();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login sign-in">
      <section className="blueprint">
        <Squares
          direction="diagonal"
          speed={0.12}
          borderColor="#25504e"
          hoverFillColor="#23584f"
          squareSize={42}
        />
        <Logo />
        <Bearing />
        <div className="caption">
          <div>
            <MapPin /> Nagpur, Maharashtra
          </div>
          <h2>
            Emergency spares for
            <br />
            Hingna &amp; Butibori MIDC
          </h2>
        </div>
      </section>
      <form onSubmit={submit}>
        <Logo />
        <div>
          <h1>Sign in to SpareGrid</h1>
          <p>Find a compatible spare and arrange collection.</p>
        </div>
        <fieldset disabled={busy}>
          <legend>Select a demo account</legend>
          <div className="roles">
            {Object.entries(roles).map(([key, label]) => {
              const Icon = icons[key];
              return (
                <button
                  type="button"
                  key={key}
                  aria-pressed={email === key + "@sparegrid.in"}
                  onClick={() => {
                    setEmail(key + "@sparegrid.in");
                    setPassword("Grid@2026");
                    setVisible(false);
                    setError("");
                  }}
                >
                  <Icon />
                  {label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <div className="password">
          <label>
            Password
            <input
              type={visible ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
          <ArrowRight />
        </button>
      </form>
    </main>
  );
}

