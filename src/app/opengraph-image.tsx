import { ImageResponse } from "next/og";
import { getPortfolioStats } from "@/data/stats";

export const runtime = "edge";

export const alt =
  "Faiz Iqbal Itishom — AI & Data Systems Engineer Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const stats = getPortfolioStats();

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A1026",
          color: "#F8F6EE",
          fontFamily: "sans-serif",
          padding: "72px",
          borderTop: "6px solid #D4B06A",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <span
            style={{
              fontSize: "20px",
              color: "#8EA4C4",
              letterSpacing: "0.02em",
            }}
          >
            CAT-01 · AI &amp; Data Systems Engineer
          </span>

          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              backgroundColor: "#142B52",
              border: "1px solid rgba(212, 176, 106, 0.45)",
              color: "#F8F6EE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 600,
            }}
          >
            FI
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <h1
            style={{
              fontSize: "84px",
              fontWeight: 500,
              color: "#F8F6EE",
              margin: 0,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            Faiz Iqbal Itishom
          </h1>
          <p
            style={{
              fontSize: "32px",
              color: "#C7D2E0",
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            Applied ML · GeoAI · Interactive Analytics — Universitas Airlangga
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            paddingTop: "24px",
            borderTop: "1px solid rgba(248, 246, 238, 0.14)",
            fontSize: "22px",
            color: "#C7D2E0",
          }}
        >
          <span>
            PT SPIL · AirNav Indonesia · IRIS Unair · {stats.externalPodiums}{" "}
            Podiums ({stats.firstPlaces}× 1st)
          </span>
          <span style={{ color: "#D4B06A" }}>github.com/Faiz7557</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
