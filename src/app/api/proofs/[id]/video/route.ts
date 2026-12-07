import type { NextRequest } from "next/server";
import { proofFileResponse } from "@/lib/proof-file-route";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/proofs/[id]/video">) {
  const { id } = await ctx.params;
  return proofFileResponse(id, "video");
}
