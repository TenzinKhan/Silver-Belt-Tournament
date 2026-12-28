import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const chunks = Array.from({ length: 9 }, (_, index) =>
  `assets/prize-image/part-${String(index + 1).padStart(2, "0")}.b64`
);

const encodedParts = await Promise.all(chunks.map(path => readFile(path, "utf8")));
const base64 = encodedParts.join("").replace(/\\s/g, "");

if (base64.length !== 30144) {
  throw new Error(`Prize image Base64 length mismatch: expected 30144, got ${base64.length}.`);
}

const image = Buffer.from(base64, "base64");
if (image.length !== 22608) {
  throw new Error(`Prize image byte length mismatch: expected 22608, got ${image.length}.`);
}
if (image.toString("ascii", 0, 4) !== "RIFF" || image.toString("ascii", 8, 12) !== "WEBP") {
  throw new Error("Prize image is not a valid RIFF/WebP file.");
}

const sha256 = createHash("sha256").update(image).digest("hex");
const expectedSha256 = "fa42639a3583d6b7eab9611ae4d2117fab8980400359467a12addbff0dd95bab";
if (sha256 !== expectedSha256) {
  throw new Error(`Prize image SHA-256 mismatch: got ${sha256}.`);
}

await writeFile("public/silver-belt-prize-verified.webp", image);
console.log("Prize image verified and assembled: 640x360 WebP, 22,608 bytes.");
