import "server-only";

/** Sends an email through Resend. Without RESEND_API_KEY it only logs (handy for demos). */
export async function sendEmail(to: string[], subject: string, text: string) {
  if (!to.length) return;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.log(`[email skipped: RESEND_API_KEY/EMAIL_FROM not set] to=${to.join(",")} subject=${subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!res.ok) console.error("email failed", res.status, await res.text());
}
