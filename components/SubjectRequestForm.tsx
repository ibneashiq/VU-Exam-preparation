"use client";

import { useId, useState } from "react";
import { CheckCircle2, Mail, Send, AlertCircle } from "lucide-react";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function SubjectRequestForm() {
  const formId = useId();
  const [subjectCode, setSubjectCode] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorText, setErrorText] = useState("");

  const subjectId = `${formId}-subject`;
  const subjectHintId = `${formId}-subject-hint`;
  const emailId = `${formId}-email`;
  const messageId = `${formId}-message`;
  const headingId = `${formId}-heading`;

  const mailtoHref = `mailto:ibn.e.ashiq@gmail.com?subject=${encodeURIComponent(
    `[VU Exam Prep] Subject Request: ${subjectCode || "New Subject"}`
  )}&body=${encodeURIComponent(
    `Subject / Term: ${subjectCode}\nFrom: ${replyEmail || "Student"}\n\nQuery / Details:\n${message}`
  )}`;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot) return;

    const trimmedSubject = subjectCode.trim();
    if (!trimmedSubject) {
      setStatus("error");
      setErrorText("Please enter a VU course code or topic.");
      document.getElementById(subjectId)?.focus();
      return;
    }

    setStatus("submitting");
    setErrorText("");

    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/ibn.e.ashiq@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `VU Exam Prep Request: ${trimmedSubject}`,
            _template: "table",
            subject_code: trimmedSubject,
            email: replyEmail.trim() || "Not provided",
            message: message.trim() || "Requesting MCQs for this subject.",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setStatus("success");
      setSubjectCode("");
      setReplyEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorText(
        "Could not send directly right now. You can use the Email App button below."
      );
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2
            id={headingId}
            className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg"
          >
            Request a Subject or Send a Query
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Need another VU Mid-Term or Final-Term course added? Send your
            request directly to{" "}
            <span className="font-medium text-slate-800 dark:text-slate-200">
              ibn.e.ashiq@gmail.com
            </span>
            .
          </p>
        </div>
      </div>

      <form
        action="https://formsubmit.co/ibn.e.ashiq@gmail.com"
        method="POST"
        onSubmit={handleSubmit}
        aria-labelledby={headingId}
        className="mt-5 space-y-4"
      >
        {/* Honeypot for spam bots */}
        <input
          type="text"
          name="_honey"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          autoComplete="off"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={subjectId}
              className="text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Course Code &amp; Exam Term{" "}
              <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">
                *
              </span>
            </label>
            <span
              id={subjectHintId}
              className="text-xs text-slate-500 dark:text-slate-400"
            >
              Example: CS101 Mid-Term or MGT211 Final-Term
            </span>
            <input
              id={subjectId}
              name="subject_code"
              type="text"
              required
              value={subjectCode}
              onChange={(e) => {
                setSubjectCode(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              aria-describedby={subjectHintId}
              aria-invalid={status === "error" && !subjectCode.trim()}
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="CS101 Mid-Term"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={emailId}
              className="text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Your Email{" "}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                (optional, for reply)
              </span>
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              We&apos;ll only use this to notify you when added
            </span>
            <input
              id={emailId}
              name="email"
              type="email"
              value={replyEmail}
              onChange={(e) => setReplyEmail(e.target.value)}
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="student@vu.edu.pk"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor={messageId}
            className="text-sm font-semibold text-slate-800 dark:text-slate-200"
          >
            Query or Notes{" "}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              (optional)
            </span>
          </label>
          <textarea
            id={messageId}
            name="message"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            enterKeyHint="done"
            placeholder="Share lecture range, quiz topics, or any feedback..."
            className="min-h-[76px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {status === "submitting" ? "Sending..." : "Send Request"}
            </span>
          </button>

          <a
            href={mailtoHref}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Open Email App</span>
          </a>
        </div>

        <div role="status" aria-live="polite">
          {status === "success" && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Query sent! Thank you — we&apos;ll review your subject request
                soon.
              </span>
            </div>
          )}
          {status === "error" && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorText}</span>
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
