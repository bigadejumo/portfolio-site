import "dotenv/config";
import express from "express";
import rateLimit from "express-rate-limit";
import Database from "better-sqlite3";
import nodemailer from "nodemailer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

/* ---------- Database: a single file, messages.db ---------- */
const db = new Database(path.join(__dirname, "messages.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    message    TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);
const insertMessage = db.prepare("INSERT INTO messages (name, email, message) VALUES (?, ?, ?)");

/* ---------- Email (optional) ---------- */
const { BREVO_API_KEY, MAIL_FROM, SMTP_HOST, SMTP_PORT = "465", SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
// Two ways to send email:
//  1) Brevo HTTP API (BREVO_API_KEY) - works on free hosts like Render, which block SMTP ports
//  2) Normal SMTP (SMTP_HOST) - fine on your own computer or a paid host
const mailer = SMTP_HOST
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

/* ---------- App ---------- */
const app = express();
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

// At most 5 messages per visitor every 15 minutes (stops spam)
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again in a few minutes." },
});

const clean = (value) => (typeof value === "string" ? value.trim() : "");

app.post("/api/contact", contactLimiter, async (req, res) => {
  const { name, email, message, website } = req.body ?? {};

  // "website" is a hidden field only bots fill in. Pretend it worked.
  if (website) return res.json({ ok: true });

  const n = clean(name), e = clean(email), m = clean(message);
  if (!n || !e || !m) return res.status(400).json({ error: "Please fill in every field." });
  if (n.length > 100 || e.length > 200 || m.length > 3000)
    return res.status(400).json({ error: "One of the fields is too long." });
  if (/[\r\n]/.test(n) || /[\r\n]/.test(e) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
    return res.status(400).json({ error: "Please enter a valid name and email." });

  // 1) Save first, so the message is never lost
  insertMessage.run(n, e, m);

  // 2) Then try to email it. A failed email does not fail the request.
  const subject = `New portfolio message from ${n}`;
  const text = `From: ${n} <${e}>\n\n${m}`;
  try {
    if (BREVO_API_KEY) {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          sender: { name: "Portfolio", email: MAIL_FROM },
          to: [{ email: MAIL_TO || MAIL_FROM }],
          replyTo: { email: e, name: n },
          subject,
          textContent: text,
        }),
      });
      if (!r.ok) throw new Error(`Brevo ${r.status}: ${await r.text()}`);
    } else if (mailer) {
      await mailer.sendMail({ from: `"Portfolio" <${SMTP_USER}>`, to: MAIL_TO || SMTP_USER, replyTo: e, subject, text });
    }
  } catch (err) {
    console.error("Email failed (message was still saved):", err.message);
  }
  res.json({ ok: true });
});

// Bad JSON, oversized body, etc.
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: "Something went wrong. Please try again." });
});

app.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
  if (!mailer && !BREVO_API_KEY) console.log("Email is off (no email settings). Messages are only saved to messages.db.");
});
