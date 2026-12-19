import React from "react";

function Table({ heads, rows, compact = false }) {
  return rows.length ? (
    <div className="scroll">
      <table className={compact ? "compact" : undefined}>
        <thead>
          <tr>
            {heads.split("|").map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, k) => (
                <td data-label={heads.split("|")[k]} key={k}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="p-6">No matching records.</p>
  );
}

export { Table };
