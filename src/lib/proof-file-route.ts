import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import { getProofForViewer } from "./data";
import { presignDownload } from "./storage";

/** Checks access, then redirects to a short-lived signed storage URL. */
export async function proofFileResponse(proofId: string, kind: "video" | "thumbnail") {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const proof = await getProofForViewer(proofId, user);
  const key = proof ? (kind === "video" ? proof.videoKey : proof.thumbnailKey) : null;
  if (!key) return new NextResponse("Not found", { status: 404 });
  const res = NextResponse.redirect(await presignDownload(key), 302);
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
