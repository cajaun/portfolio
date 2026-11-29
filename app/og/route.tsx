import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/data/site";

export const runtime = "nodejs";

function toDataUrl(buffer: Buffer) {
  return `data:image/png;base64,${buffer.toString("base64")}`;
}

function formatMonth(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") ?? SITE.name;
  const date = formatMonth(searchParams.get("date"));

  const [boldFont, mediumFont, avatar] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/OpenRunde-Bold.otf")),
    readFile(join(process.cwd(), "app/fonts/OpenRunde-Medium.otf")),
    readFile(join(process.cwd(), "app/og/avatar.png")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          background: "#ffffff",
          boxSizing: "border-box",
          color: "#222222",
          display: "flex",
          flexDirection: "column",
          fontFamily: "Open Runde",
          height: "100%",
          justifyContent: "space-between",
          padding: "88px",
          width: "100%",
        }}
      >
        <div style={{ alignItems: "center", display: "flex", gap: 20 }}>
          <img
            src={toDataUrl(avatar)}
            width={64}
            height={64}
            alt=""
            style={{
              border: "1px solid rgba(0, 0, 0, 0.08)",
              borderRadius: 9999,
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {SITE.name}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {date ? (
            <div
              style={{
                color: "#646464",
                display: "flex",
                fontSize: 30,
                fontWeight: 500,
                letterSpacing: "-0.01em",
                marginBottom: 20,
              }}
            >
              {date}
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              fontSize: 68,
              fontWeight: 700,
              letterSpacing: "-0.035em",
              lineHeight: 1.1,
              maxWidth: "900px",
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    {
      fonts: [
        { data: boldFont, name: "Open Runde", style: "normal", weight: 700 },
        { data: mediumFont, name: "Open Runde", style: "normal", weight: 500 },
      ],
      height: 630,
      width: 1200,
    },
  );
}
