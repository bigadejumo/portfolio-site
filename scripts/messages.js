// Run with:  npm run messages
import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(dir, "..", "messages.db"), { fileMustExist: true });
const rows = db.prepare("SELECT id, name, email, message, created_at FROM messages ORDER BY id DESC").all();

if (!rows.length) console.log("No messages yet.");
for (const r of rows) {
  console.log(`#${r.id}  ${r.created_at} (UTC)\nFrom: ${r.name} <${r.email}>\n${r.message}\n${"-".repeat(40)}`);
}
