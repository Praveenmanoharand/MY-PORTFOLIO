import nodemailer from "nodemailer";

const attempts = new Map<string, { count: number; expires: number }>();
const WINDOW_MS = 10 * 60 * 1000;

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = req.body ?? {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name) ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      message.length < 10 || message.length > 4000 || phone.length > 40) {
    return res.status(400).json({ error: "Please provide valid contact details and a message." });
  }

  const smtpEmail = process.env.SMTP_EMAIL;
  const smtpPassword = process.env.SMTP_PASSWORD;

  if (!smtpEmail || !smtpPassword) {
    return res.status(503).json({ error: "Email delivery is temporarily unavailable." });
  }

  const now = Date.now();
  attempts.forEach((entry, key) => { if (entry.expires <= now) attempts.delete(key); });
  const forwarded = req.headers?.["x-vercel-forwarded-for"];
  const ip = (process.env.VERCEL && typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket?.remoteAddress) || "unknown";
  const entry = attempts.get(ip) ?? { count: 0, expires: now + WINDOW_MS };
  if (entry.count >= 5 || (attempts.size >= 10000 && !attempts.has(ip))) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.expires - now) / 1000))));
    return res.status(429).json({ error: "Too many requests. Please try again later." });
  }
  entry.count++;
  attempts.set(ip, entry);

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpEmail,
        pass: smtpPassword,
      },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 10000,
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${smtpEmail}>`,
      to: smtpEmail,
      replyTo: String(email),
      subject: `New Portfolio Inquiry from ${String(name)}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : null,
        "",
        "Message:",
        String(message),
      ]
        .filter(Boolean)
        .join("\n"),
    });

    return res.status(200).json({ ok: true });
  } catch (err: any) {
    console.error("Contact email error:", err?.code || "SMTP_ERROR");
    return res.status(502).json({ error: "Email delivery could not be confirmed." });
  }
}
