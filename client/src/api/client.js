async function api(path, b) {
  let r = await fetch("/api/" + path, {
    method: b ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + sessionStorage.token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(b),
  });
  if (r.status === 401) sessionStorage.clear();
  if (r.status === 429) throw Error("Too many attempts. Try again shortly.");
  const d = await r.json();
  if (!r.ok) throw Error(d.error);
  return d;
}

export { api };
