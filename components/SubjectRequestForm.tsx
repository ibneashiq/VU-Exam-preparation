"use client";

import { useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function SubjectRequestForm() {
  const formId = useId();
  const formRef = useRef<HTMLFormElement | null>(null);
  const [subjectCode, setSubjectCode] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const subjectId = `${formId}-subject`;
  const subjectHintId = `${formId}-subject-hint`;
  const emailId = `${formId}-email`;
  const messageId = `${formId}-message`;
  const headingId = `${formId}-heading`;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot) return;

    const trimmedSubject = subjectCode.trim();
    if (!trimmedSubject) {
      setStatus("error");
      setStatusMessage("Please enter a VU course code or topic.");
      document.getElementById(subjectId)?.focus();
      return;
    }

    setStatus("submitting");
    setStatusMessage("");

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
            _captcha: "false",
            subject_code: trimmedSubject,
            email: replyEmail.trim() || "Not provided",
            message: message.trim() || "Requesting MCQs for this subject.",
          }),
        }
      );

      const result = (await response.json().catch(() => null)) as
        | { success?: string | boolean; message?: string }
        | null;

      if (!response.ok || result?.success === false || result?.success === "false") {
        throw new Error(
          result?.message || "FormSubmit could not process the request."
        );
      }

      setStatus("success");
      setStatusMessage(
        "Query sent to ibn.e.ashiq@gmail.com! Thank you — we will review your subject request soon."
      );
      setSubjectCode("");
      setReplyEmail("");
      setMessage("");
    } catch (err) {
      // If browser/CORS/ad-blocker blocked the AJAX fetch (e.g. "Failed to fetch" on localhost),
      // fall back to a standard HTML form POST to FormSubmit so it still delivers.
      if (err instanceof TypeError && formRef.current) {
        formRef.current.submit();
        return;
      }

      setStatus("error");
      setStatusMessage(
        err instanceof Error
          ? err.message
          : "Could not send your query right now. Please try again in a moment."
      );
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-slate-300/80 bg-slate-100/80 p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/80 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Student Feedback &amp; Requests
          </span>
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
        ref={formRef}
        action="https://formsubmit.co/ibn.e.ashiq@gmail.com"
        method="POST"
        onSubmit={handleSubmit}
        aria-labelledby={headingId}
        className="mt-5 space-y-4"
      >
        <input
          type="hidden"
          name="_subject"
          value={`VU Exam Prep Request: ${subjectCode.trim() || "New Subject"}`}
        />
        <input type="hidden" name="_template" value="table" />
        <input type="hidden" name="_captcha" value="false" />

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
              <span
                className="text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              >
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

        <div role="status" aria-live="polite">
          {status === "success" && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}
          {status === "error" && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
