import { promises as fs } from "fs";
import path from "path";

// Reset codes by email, through Resend. Switched on by two environment variables:
// RESEND_API_KEY and MAIL_FROM (an address on a domain verified in Resend).
// For local testing, MAIL_TEST with SAVINGS_DIR writes the message to a folder instead.
const TEST = process.env.SAVINGS_DIR && process.env.MAIL_TEST ? process.env.SAVINGS_DIR : null;

export const mailOn = () => Boolean(TEST || (process.env.RESEND_API_KEY && process.env.MAIL_FROM));

export async function sendCode(to: string, code: string) {
    const subject = "Your 52 week challenge code";
    const text = `Your code is ${code}. It works for 10 minutes.\n\nIf you did not ask for it, you can ignore this email.`;
    if (TEST) {
        await fs.writeFile(path.join(TEST, "outbox.json"), JSON.stringify({ to, subject, text, code }));
        return;
    }
    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }),
    });
    if (!res.ok) throw new Error(`mail ${res.status} ${await res.text()}`);
}
