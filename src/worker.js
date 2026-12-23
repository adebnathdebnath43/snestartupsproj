const TO_EMAIL = "adebnath.debnath42@gmail.com";
const FROM_EMAIL = "Sne Website <onboarding@resend.dev>";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (s) => s.replace(/[\r\n]+/g, " ");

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
      const message = clean(payload.message, 2000);

      if (!name || (!email && !phone)) {
        return Response.json({ error: "Name and an email or phone number are required" }, { status: 400 });
      }
      const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email);
      if (email && !emailOk) {
        return Response.json({ error: "Invalid email address" }, { status: 400 });
      }

      const html = `
        <h2>New registration from the website</h2>
        <p><b>Name:</b> ${esc(name)}</p>
        <p><b>Email:</b> ${esc(email || "not provided")}</p>
        <p><b>Phone:</b> ${esc(phone || "not provided")}</p>
        <p><b>Service:</b> ${esc(service || "not specified")}</p>
        <p><b>Message:</b><br>${esc(message).replace(/\n/g, "<br>")}</p>`;
      const text =
        `New registration from the website\n\nName: ${name}\nEmail: ${email || "not provided"}\n` +
        `Phone: ${phone || "not provided"}\nService: ${service || "not specified"}\n\nMessage:\n${message}`;

      const body = {
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        subject: `New registration: ${name}${service ? " - " + service : ""}`,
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
