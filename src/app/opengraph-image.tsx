import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name} — ${profile.role}`;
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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF9F6",
          color: "#111315",
          padding: "72px 84px",
          borderTop: "10px solid #1456D1",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            color: "#525866",
          }}
        >
          <span>sumukhaupadhyaya.dev</span>
          <span>Bengaluru, India · overclocked-2124</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
            }}
          >
            {profile.name}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 500,
              color: "#1456D1",
            }}
          >
            {profile.role}
          </div>
          <div
            style={{
              fontSize: 24,
              color: "#525866",
              maxWidth: "920px",
              lineHeight: 1.45,
            }}
          >
            2x SWE Intern at Auxia · VP, Coding Club RVCE · B.E. RVCE (9.69 CGPA) & BS IIT Madras (9.15 GPA)
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "36px",
            fontSize: 20,
            color: "#111315",
            borderTop: "2px solid #E4E6EB",
            paddingTop: "28px",
          }}
        >
          <span>ChipCheck (HIL Bayesian Fuzzing)</span>
          <span>·</span>
          <span>VeloCell (Kotlin / gRPC)</span>
          <span>·</span>
          <span>Overwatch (C / Linux ptrace)</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
