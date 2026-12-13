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
          backgroundColor: "#f7f4ee",
          color: "#1f1b16",
          fontFamily: "sans-serif",
          padding: "72px",
          borderTop: "6px solid #9e6b1e",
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
              color: "#746b5f",
              letterSpacing: "0.02em",
            }}
          >
            01 · AI &amp; Data Systems Engineer
          </span>

          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              backgroundColor: "#1f1b16",
              color: "#f7f4ee",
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
              color: "#1f1b16",
              margin: 0,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            Faiz Iqbal Itishom
          </h1>
          <p
            style={{
              fontSize: "34px",
              color: "#5e554a",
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
            borderTop: "1px solid rgba(31, 27, 22, 0.14)",
            fontSize: "22px",
            color: "#5e554a",
          }}
        >
          <span>
            PT SPIL · AirNav Indonesia · IRIS Unair · {stats.externalPodiums}{" "}
            Podiums ({stats.firstPlaces}× 1st)
          </span>
          <span style={{ color: "#9e6b1e" }}>github.com/Faiz7557</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
