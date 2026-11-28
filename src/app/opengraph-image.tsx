import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Cryspar. Beyond one lifetime. An afterlife of possibility, kept open for tomorrow.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Read once at module scope: the font never depends on the request. */
const spectralLight = await readFile(
  join(process.cwd(), "node_modules/@fontsource/spectral/files/spectral-latin-300-normal.woff"),
);

const HORIZON = 452;

/** The share image: the same horizon the home page opens on. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#ffffff",
          color: "#0b3954",
          fontFamily: "Spectral",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: HORIZON,
            backgroundImage:
              "linear-gradient(180deg, #86c7ee 0%, #b5ddf5 46%, #e6f3fc 84%, #ffffff 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 470,
            top: HORIZON - 330,
            width: 660,
            height: 660,
            backgroundImage:
              "radial-gradient(circle at 50% 50%, rgba(255,238,198,0.98) 0%, rgba(255,246,222,0.7) 22%, rgba(255,255,255,0.3) 44%, rgba(255,255,255,0) 66%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: HORIZON,
            width: 1200,
            height: 630 - HORIZON,
            backgroundImage: "linear-gradient(180deg, #c5e3f6 0%, #d9edfa 42%, #f1f8fd 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: HORIZON - 1,
            width: 1200,
            height: 2,
            backgroundColor: "#ffffff",
          }}
        />

        <div
          style={{ position: "absolute", left: 80, top: 62, display: "flex", alignItems: "center" }}
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 32 32"
            fill="none"
            stroke="#0b3954"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 4.5h17.5L22 27.5H4.5z" strokeWidth="1.5" />
            <path d="M1.5 14.25h29" strokeWidth="1.5" />
            <path d="M7.6 18.75h15.6" strokeWidth="1.25" opacity="0.55" />
          </svg>
          <div style={{ display: "flex", marginLeft: 14, fontSize: 36 }}>Cryspar</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 80,
            top: 166,
            display: "flex",
            flexDirection: "column",
            fontSize: 80,
            lineHeight: 1.06,
            letterSpacing: -1.8,
          }}
        >
          <div style={{ display: "flex" }}>Beyond one lifetime.</div>
          <div style={{ display: "flex" }}>An afterlife of possibility,</div>
          <div style={{ display: "flex" }}>kept open for tomorrow.</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 80,
            top: 520,
            display: "flex",
            fontSize: 29,
            color: "#3a5b70",
          }}
        >
          Cryopreservation after legal death. Revival is not promised.
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Spectral", data: spectralLight, style: "normal", weight: 300 }],
    },
  );
}
