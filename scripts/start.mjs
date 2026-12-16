import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const flags =
  process.argv[2] === "build"
    ? ["build", "--webpack"]
    : [
        "start",
        "-H",
        process.env.RAILWAY_ENVIRONMENT_ID ? "0.0.0.0" : "127.0.0.1",
        "-p",
        process.env.PORT || "3600",
      ];
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), ...flags], {
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "production" },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("exit", (code) => process.exit(code ?? 0));
