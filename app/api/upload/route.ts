import { randomUUID } from "node:crypto";
import { getDownloadURL } from "firebase-admin/storage";
import { adminStorage } from "@/lib/firebase-admin";

export const runtime = "nodejs";
const maxBytes = 3 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    if (Number(req.headers.get("Content-Length") || 0) > maxBytes + 16_384) {
      return Response.json({ error: "Choose an image under 3 MB." }, { status: 413 });
    }
    const file = (await req.formData()).get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > maxBytes) {
      return Response.json({ error: "Choose an image under 3 MB." }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const format = buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png"
      : buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ? "jpeg"
      : buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP" ? "webp" : null;
    if (!format || file.type !== "image/" + format) {
      return Response.json({ error: "Choose a PNG, JPG or WEBP image." }, { status: 400 });
    }

    const proof = adminStorage().file("payment-proofs/" + randomUUID() + "." + format);
    await proof.save(buffer, {
      resumable: false,
      metadata: {
        contentType: file.type,
        cacheControl: "private, no-store",
        metadata: { firebaseStorageDownloadTokens: randomUUID() },
      },
    });
    return Response.json({ url: await getDownloadURL(proof) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Payment proof upload failed:", (error as { code?: string }).code || "upload-error");
    return Response.json({ error: "Upload failed" }, { status: 500 });
  }
}
