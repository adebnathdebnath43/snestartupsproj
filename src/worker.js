const TO_EMAIL = "adebnath.debnath42@gmail.com";
const FROM_EMAIL = "Sne Website <onboarding@resend.dev>";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (s) => s.replace(/[\r\n]+/g, " ");

const fmtDate = (d) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Accepts YYYY-MM-DD from the date input; returns "15 March 2027" or ""
const eventDateText = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  const d = new Date(v + "T00:00:00Z");
  return Number.isNaN(d.getTime()) ? "" : fmtDate(d);
};

const todayText = () =>
  new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

function buildEmail({ name, email, phone, service, date, location, message }) {
  const firstName = name.split(/\s+/)[0];
  const rows = [
    ["Full name", name],
    ["Email", email || "Not provided"],
    ["Phone", phone || "Not provided"],
    ["Service", service || "Not specified"],
    ["Event date", date || "Not specified"],
    ["Location", location || "Not specified"],
    ["Registered on", todayText()],
  ];
  if (message) rows.push(["Additional details", message]);

  const rowsHtml = rows
    .map(
      ([label, value]) => `
      <tr><td style="padding:10px 0 0;font-size:12px;color:#8a6d3b;text-transform:uppercase;letter-spacing:1px">${esc(label)}</td></tr>
      <tr><td style="padding:2px 0 10px;font-size:16px;font-weight:bold;color:#2b0a0a;border-bottom:1px solid #f0e0c8">${esc(value).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f7f1ea;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;padding:28px">
    <tr><td><h1 style="margin:0 0 6px;font-size:26px;color:#7a1020">New Registration!</h1>
    <h2 style="margin:0 0 18px;font-size:18px;color:#2b0a0a">You've got a new makeup enquiry \u{1F484}</h2>
    <p style="margin:0 0 4px;font-size:15px;color:#333">Hi Sne,</p>
    <p style="margin:0 0 18px;font-size:15px;color:#333">Someone has just registered through your website. Here are their details:</p>
    <p style="margin:0;font-size:13px;font-weight:bold;letter-spacing:1px;color:#7a1020">CUSTOMER DETAILS</p></td></tr>
    ${rowsHtml}
    <tr><td style="padding-top:20px;font-size:15px;color:#333"><b>Next step:</b> Please contact ${esc(firstName)} to discuss their makeup requirements and availability.</td></tr>
  </table></body></html>`;

  const text =
    `New Registration!\n\nYou've got a new makeup enquiry \u{1F484}\n\nHi Sne,\n\n` +
    `Someone has just registered through your website. Here are their details:\n\nCUSTOMER DETAILS\n\n` +
    rows.map(([l, v]) => `${l}\n${v}\n`).join("\n") +
    `\nNext step: Please contact ${firstName} to discuss their makeup requirements and availability.`;

  return { html, text };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/send-email") {
      if (request.method !== "POST") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: { Allow: "POST" },
        });
      }

      const apiKey = env.EMAIL_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "EMAIL_API_KEY is not configured. Run: npx wrangler secret put EMAIL_API_KEY" },
          { status: 500 },
        );
      }

      let payload;
      try {
        payload = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
      }

      const name = oneLine(clean(payload.name, 100));
      const email = oneLine(clean(payload.email, 200));
      const phone = oneLine(clean(payload.phone, 40));
      const service = oneLine(clean(payload.service, 100));
      const location = oneLine(clean(payload.location, 150));
      const date = eventDateText(clean(payload.date, 10));
      const message = clean(payload.message, 2000);

      if (!name || (!email && !phone)) {
        return Response.json({ error: "Name and an email or phone number are required" }, { status: 400 });
      }
      const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email);
      if (email && !emailOk) {
        return Response.json({ error: "Invalid email address" }, { status: 400 });
      }

      const { html, text } = buildEmail({ name, email, phone, service, date, location, message });

      const body = {
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        subject: `New Registration: ${name}${service ? " - " + service : ""}`,
        html,
        text,
      };
      if (emailOk) body.reply_to = email;

      let res;
      try {
        res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });
      } catch {
        return Response.json({ error: "Could not reach the email service" }, { status: 502 });
      }

      if (!res.ok) {
        console.error("Resend error", res.status, await res.text());
        return Response.json({ error: "Email could not be sent" }, { status: 502 });
      }

      return Response.json({ ok: true });
    }

    return env.ASSETS.fetch(request);
  },
};
