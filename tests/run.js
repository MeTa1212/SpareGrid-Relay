process.env.TEST_DB = "yes";
process.env.PORT = "4174";
const { server } = await import("../server/index.js");
const { pool, shutdown } = await import("../server/db/connection.js");
const { seed } = await import("../server/db/seed.js");
try {
  if (process.argv.includes("browser")) {
    await pool.query("update network set data=$1 where id=2", [seed()]);
    await import("./browser.js");
  } else await import("./integration.js");
} finally {
  await new Promise((resolve) => server.close(resolve));
  await shutdown();
}
