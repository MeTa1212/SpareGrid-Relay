import SpotlightCard from "./reactbits/SpotlightCard.jsx";
import React from "react";
import { sum, money } from "../utils/format.js";
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  AreaChart,
  Area,
} from "recharts";

function Trend({ orders }) {
  const data = Array.from({ length: 8 }, (_, i) => {
    const a = orders.filter(
      (j) => Math.floor((Date.now() - j.collected) / 604800000) === 7 - i,
    );
    return {
      week: i === 7 ? "This week" : 7 - i + "w ago",
      units: a.length,
      revenue: sum(a, (j) => j.price),
    };
  });
  return (
    <section className="panel">
      <header>
        <h2>Weekly consumption</h2>Units collected
      </header>
      <ResponsiveContainer width="100%" height={275}>
        <BarChart data={data} margin={{ right: 24, bottom: 12 }}>
          <CartesianGrid vertical={false} stroke="#eee" />
          <XAxis dataKey="week" fontSize={11} />
          <YAxis allowDecimals={false} />
          <Tooltip
            formatter={(n, k, p) => [
              n + " · " + money(p.payload.revenue),
              "Units · sales",
            ]}
          />
          <Bar dataKey="units" fill="#00966d" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
function Metric({ item: [Icon, label, value, detail, color, series] }) {
  return (
    <SpotlightCard
      className="metric panel"
      spotlightColor="color-mix(in srgb, var(--accent) 11%, transparent)"
      style={{ "--accent": color }}
    >
      <div>
        <span>
          <Icon />
        </span>
        {label}
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
      {series && (
        <aside>
          <AreaChart width={86} height={36} data={series.map((n) => ({ n }))}>
            <Area
              dataKey="n"
              type="monotone"
              stroke={color}
              fill={color}
              fillOpacity={0.1}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </aside>
      )}
    </SpotlightCard>
  );
}
export { Trend, Metric };
