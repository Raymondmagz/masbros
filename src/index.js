export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/send-email") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" }
        });
      }

      try {
        const { name, email, type, message } = await request.json();

        if (!name || !email || !message) {
          return new Response(JSON.stringify({ error: "Please fill in all required fields." }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }

        const resendResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: "MasBros Website <onboarding@resend.dev>",
            to: ["masbrosma@outlook.com"],
            reply_to: email,
            subject: `[MasBros Inquiry - ${type || "General"}] from ${name}`,
            text: `Name: ${name}\nReply-To Email: ${email}\nInquiry Type: ${type || "General"}\n\nMessage:\n${message}`
          })
        });

        const result = await resendResponse.json();

        if (!resendResponse.ok) {
          return new Response(JSON.stringify({ error: result.message || "Failed to send email." }), {
            status: resendResponse.status,
            headers: { "Content-Type": "application/json" }
          });
        }

        return new Response(JSON.stringify({ success: true, id: result.id }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Server processing error." }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
