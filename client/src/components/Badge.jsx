import React from "react";

function Badge({ text }) {
  return (
    <span
      className={
        "badge " +
        (["Reported", "Down", "Low stock"].includes(text)
          ? "red"
          : ["Reserved", "Unlocked", "Pending"].includes(text)
            ? "amber"
            : "")
      }
    >
      <i />
      {text}
    </span>
  );
}

export { Badge };
