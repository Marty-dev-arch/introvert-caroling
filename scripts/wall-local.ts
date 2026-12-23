import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { localWall } from "./wall-db.ts";

const { db, call } = await localWall();
const server = createServer(async (req, res) => {
  if (req.method !== "POST" || req.headers["content-type"] !== "application/json" || req.headers.origin) {
    res.writeHead(403).end();
    return;
  }
  try {
    let body = "";
    for await (const chunk of req) body += chunk;
    res.end(JSON.stringify(await call(JSON.parse(body))));
  } catch (err) {
    console.error(err instanceof Error ? err.message : "Local database error");
    res.writeHead(500).end();
  }
});
server.listen(0, "127.0.0.1", () => {
  const address = server.address();
  if (!address || typeof address === "string") throw Error("Local wall failed to start");
  const dev = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1"], {
    stdio: "inherit", env: { ...process.env, WALL_LOCAL_PORT: String(address.port) },
  });
  dev.on("exit", (code) => {
    server.close();
    void db.close();
    process.exitCode = code ?? 1;
  });
});
