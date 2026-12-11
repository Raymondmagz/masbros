export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const data = await request.json();
    const { name, email, type, message } = data;

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: "Please fill in all required fields." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY_V2}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        // 若尚未在 Resend 綁定自有網域，請保持 onboarding@resend.dev
        // 若已驗證網域（例如 masbros.com），可改為 "MasBros Website <noreply@你的網域.com>"
        from: "MasBros Website <noreply@masbros.us>",
        to: ["interbuytrade@gmail.com"],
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
