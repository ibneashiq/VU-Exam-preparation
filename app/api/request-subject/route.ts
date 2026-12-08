import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/seo";

interface RequestPayload {
  subject_code?: unknown;
  email?: unknown;
  message?: unknown;
  _honey?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestPayload;

    // Honeypot spam check
    if (typeof body._honey === "string" && body._honey.trim().length > 0) {
      return NextResponse.json({ ok: true, message: "Submitted." });
    }

    const subjectCode =
      typeof body.subject_code === "string" ? body.subject_code.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (subjectCode.length < 2 || subjectCode.length > 120) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid VU course code (e.g. CS101 Mid-Term).",
        },
        { status: 400 }
      );
    }

    if (email && !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid email address or leave it blank.",
        },
        { status: 400 }
      );
    }

    if (message.length > 1500) {
      return NextResponse.json(
        {
          ok: false,
          error: "Message is too long (maximum 1500 characters).",
        },
        { status: 400 }
      );
    }

    const siteUrl = getSiteUrl();
    const formSubmitRes = await fetch(
      "https://formsubmit.co/ajax/ibn.e.ashiq@gmail.com",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: siteUrl,
          Referer: `${siteUrl}/`,
        },
        body: JSON.stringify({
          _subject: `VU Exam Prep Request: ${subjectCode}`,
          _template: "table",
          _captcha: "false",
          subject_code: subjectCode,
          email: email || "Not provided",
          message: message || "Requesting MCQs for this subject.",
        }),
      }
    );

    const data = (await formSubmitRes.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;

    const rawMsg = data?.message ?? "";
    const isActivationNotice = /activat/i.test(rawMsg);

    if (isActivationNotice) {
      return NextResponse.json({
        ok: true,
        needsActivation: true,
        message:
          "FormSubmit sent an activation link to ibn.e.ashiq@gmail.com. Please open it (check Spam/Promotions too) and click 'Activate Form' once.",
      });
    }

    if (formSubmitRes.status >= 500) {
      return NextResponse.json(
        {
          ok: false,
          error: `FormSubmit.co is temporarily unavailable (HTTP ${formSubmitRes.status}). Please use the "Send via Email App" button below.`,
        },
        { status: 503 }
      );
    }

    if (
      !formSubmitRes.ok ||
      data?.success === false ||
      data?.success === "false"
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            rawMsg ||
            "Email service could not deliver the request right now. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "Query sent to ibn.e.ashiq@gmail.com! Thank you — we will review your request soon.",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to reach the email service right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
