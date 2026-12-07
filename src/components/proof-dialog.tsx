"use client";

import { useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { Check, Flag } from "lucide-react";
import type { DayInfo } from "@/lib/proof-status";
import { reviewProof } from "@/app/app/company/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "./status";

export function ProofVideo({ proofId, hasVideo }: { proofId: string; hasVideo?: boolean }) {
  if (!hasVideo) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-lg bg-muted p-4 text-center text-sm text-muted-foreground">
        This video was removed after the storage period ended.
      </div>
    );
  }
  return (
    <video
      key={proofId}
      src={`/api/proofs/${proofId}/video`}
      poster={`/api/proofs/${proofId}/thumbnail`}
      controls
      playsInline
      preload="metadata"
      className="aspect-video w-full rounded-lg bg-black"
    />
  );
}

export function ProofMeta({ day }: { day: DayInfo }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <StatusPill status={day.status} />
      {day.uploadedAt && (
        <span>
          Uploaded {format(new Date(day.uploadedAt), "d MMM yyyy, h:mm a")}
          {day.late && <span className="font-medium text-amber-700"> · late</span>}
        </span>
      )}
    </div>
  );
}

/** View a proof video; companies and the admin can accept or flag it. */
export function ProofDialog({
  day,
  subtitle,
  canReview,
  onClose,
}: {
  day: DayInfo | null;
  subtitle: string;
  canReview: boolean;
  onClose: () => void;
}) {
  const [flagging, setFlagging] = useState(false);
  const [comment, setComment] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(decision: "accepted" | "flagged") {
    if (!day?.proofId) return;
    startTransition(async () => {
      const res = await reviewProof({ proofId: day.proofId!, decision, comment: decision === "flagged" ? comment : undefined });
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      toast.success(decision === "accepted" ? "Proof accepted" : "Proof flagged. The theatre has been notified.");
      setFlagging(false);
      setComment("");
      onClose();
    });
  }

  return (
    <Dialog
      open={!!day}
      onOpenChange={(open) => {
        if (!open) {
          setFlagging(false);
          setComment("");
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-xl">
        {day && (
          <>
            <DialogHeader>
              <DialogTitle>Proof for {format(parseISO(day.date), "EEEE d MMMM yyyy")}</DialogTitle>
              <DialogDescription>{subtitle}</DialogDescription>
            </DialogHeader>
            {day.proofId && <ProofVideo proofId={day.proofId} hasVideo={day.hasVideo} />}
            <ProofMeta day={day} />
            {day.reviewComment && (
              <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                <span className="font-medium">Comment:</span> {day.reviewComment}
              </p>
            )}
            {canReview && day.proofId && (
              <div className="grid gap-3 border-t pt-3">
                {flagging ? (
                  <>
                    <Textarea
                      autoFocus
                      placeholder="What's wrong? e.g. the ad isn't visible, wrong ad, video too short…"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" onClick={() => setFlagging(false)} disabled={pending}>
                        Cancel
                      </Button>
                      <Button variant="destructive" onClick={() => submit("flagged")} disabled={pending || !comment.trim()}>
                        <Flag /> Flag proof
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-wrap justify-end gap-2">
                    {day.status !== "flagged" && (
                      <Button variant="outline" onClick={() => setFlagging(true)} disabled={pending}>
                        <Flag /> Flag a problem
                      </Button>
                    )}
                    {day.status !== "accepted" && (
                      <Button onClick={() => submit("accepted")} disabled={pending}>
                        <Check /> Accept
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
