import React from "react";

function section(title, content, right) {
  return (
    <section className="panel">
      <header>
        <h2>{title}</h2>
        {right}
      </header>
      {content}
    </section>
  );
}

export { section };
