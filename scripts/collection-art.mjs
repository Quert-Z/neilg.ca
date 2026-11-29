import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export async function collectionCover(artist, album) {
  const label = album.toUpperCase();
  const category = album.toLowerCase();
  const name = artist.toUpperCase();
  const escaped = name.replace(/[&<>]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[character]);
  const fontSize = Math.min(16, Math.floor(490 / Math.max(1, [...name].length * 0.95)));
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
    <g fill="#f7f7f7" text-anchor="middle" font-family="Arial, sans-serif">
      <text x="300" y="76" font-size="69" font-weight="700" letter-spacing="2">${label}</text>
      <text x="300" y="103" font-size="${fontSize}" font-weight="600" letter-spacing="${Math.min(5, fontSize / 3)}">${escaped}</text>
    </g>
  </svg>`);
  const template = fileURLToPath(new URL(`../public/assets/collection-chrome-${category}.jpg`, import.meta.url));
  const art = await sharp(template)
    .composite([{ input: overlay }]).jpeg({ quality: 90 }).toBuffer();
  const slug = artist.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const suffix = createHash("sha256").update(art).digest("hex").slice(0, 8);
  return { path: `assets/art-chrome-${category}-${slug || "artist"}-${suffix}.jpg`, art };
}
