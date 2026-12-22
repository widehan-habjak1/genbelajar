import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS mengisi area transparan dengan hitam, jadi logo bundar diberi latar putih.
export default async function AppleIcon() {
  const logo = await readFile(join(process.cwd(), "public/figma/logo.png"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
        <img src={`data:image/png;base64,${logo.toString("base64")}`} width={164} height={164} alt="" />
      </div>
    ),
    size,
  );
}
