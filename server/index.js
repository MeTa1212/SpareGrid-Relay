import { shutdown } from "./db/connection.js";
import { auth, authenticate } from "./routes/auth.js";
import { network } from "./routes/network.js";
import express from "express";
const app = express();
const railway = Boolean(process.env.RAILWAY_ENVIRONMENT_ID) && process.env.TEST_DB !== "yes";
if (railway) app.set("trust proxy", 1);
app.use(express.json({ limit: "16kb" }), express.static("dist"));
app.use(auth);
app.use("/api", authenticate);
app.use(network);
app.use((e, req, res, _next) => {
  void _next;
  if (!e.status) console.error(e);
  res
    .status(e.status || 500)
    .json({ error: e.status ? e.message : "Server error" });
});
export const server = app.listen(process.env.PORT || 4173, railway ? "0.0.0.0" : "127.0.0.1", () =>
  console.log("SpareGrid ready"),
);
process.once("SIGINT", () => server.close(shutdown));
process.once("SIGTERM", () => server.close(shutdown));
