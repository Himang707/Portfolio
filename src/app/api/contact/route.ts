import { NextResponse } from "next/server";

const RECIPIENT_EMAIL = "himangpanchal707@gmail.com";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ContactPayload;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || name.length > 120) {
      return NextResponse.json({ ok: false, error: "Please enter a valid name." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email) || email.length > 180) {
      return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!message || message.length > 4000) {
      return NextResponse.json({ ok: false, error: "Please include a message (max 4000 chars)." }, { status: 400 });
    }

    // 1. Optional Resend delivery if RESEND_API_KEY is configured
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const fromAddress = process.env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [RECIPIENT_EMAIL],
          reply_to: email,
          subject: `Portfolio Inquiry from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: "Email delivery service rejected the request. Please email directly." },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true, mode: "sent" });
    }

    // 2. Optional Formspree relay if FORMSPREE_ENDPOINT is configured
    const formspreeUrl = process.env.FORMSPREE_ENDPOINT;
    if (formspreeUrl) {
      const res = await fetch(formspreeUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: "Form relay could not deliver message. Please email directly." },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true, mode: "sent" });
    }

    // 3. Honest fallback when no server email provider is configured yet
    return NextResponse.json({ ok: true, mode: "mailto_fallback" });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }
}
