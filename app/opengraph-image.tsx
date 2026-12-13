import { ImageResponse } from "next/og";

export const alt =
  "VU Exam Prep — Free Virtual University Mid-Term & Final-Term MCQ Practice";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #070b19 0%, #0f172a 55%, #1e3a8a 100%)",
          padding: "64px",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              fontWeight: 800,
            }}
          >
            VU
          </div>
          <div style={{ fontSize: "28px", fontWeight: 700, color: "#93c5fd" }}>
            Virtual University Exam Preparation
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            Free VU Mid-Term &amp; Final-Term MCQ Practice
          </div>
          <div style={{ fontSize: "28px", color: "#cbd5e1", lineHeight: 1.4 }}>
            Instant feedback, verified explanations, 1-min/MCQ exam timer, and
            missed-question drills. No login required.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#94a3b8",
          }}
        >
          <span>EDU101 • EDU201 • EDU301 • EDU402 • EDU405 • PSY406 (673 MCQs)</span>
          <span>vu-exam-preparation.vercel.app</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
