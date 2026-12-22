import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "GenBelajar — ruang belajar siswa dengan asisten AI Jui";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/figma/logo.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 64, padding: "0 96px", background: "#ffc21b", color: "#0e294f" }}>
        <img src={src} width={300} height={300} alt="" style={{ borderRadius: 150, background: "#fff" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2 }}>GenBelajar</div>
          <div style={{ fontSize: 38, lineHeight: 1.3, maxWidth: 640 }}>Materi, tugas, catatan, dan asisten belajar Jui dalam satu tempat.</div>
        </div>
      </div>
    ),
    size,
  );
}
