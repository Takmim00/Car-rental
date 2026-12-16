export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ sent: boolean; id?: string; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() || "Carola Atelier <concierge@carola.app>";

  if (!apiKey) {
    console.info(
      `[carola-email:dry-run] RESEND_API_KEY not set — skipped email to=${params.to} subject="${params.subject}"`
    );
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend email error:", res.status, errText);
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }

    const data = (await res.json()) as { id?: string };
    return { sent: true, id: data.id };
  } catch (err) {
    console.error("Resend network failure:", err);
    return { sent: false, reason: "Email dispatch failed" };
  }
}
