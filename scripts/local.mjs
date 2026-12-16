import { readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";

const template = await readFile(".env.example", "utf8");
const content = template
  .replace(/^ADMIN_PASSWORD=$/m, "ADMIN_PASSWORD=" + randomBytes(18).toString("base64url"))
  .replace(/^ADMIN_SECRET=$/m, "ADMIN_SECRET=" + randomBytes(40).toString("hex"));
try {
  await writeFile(".env.local", content, { mode: 0o600, flag: "wx" });
  console.log("Created .env.local. Find the local admin password in ADMIN_PASSWORD.");
} catch (err) {
  if (err.code !== "EEXIST") throw err;
  console.log("Keeping existing .env.local.");
}
