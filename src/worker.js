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

      // TODO: replace with your provider's send call.

      return Response.json({ ok: true, received: payload });
    }

    return env.ASSETS.fetch(request);
  },
};
