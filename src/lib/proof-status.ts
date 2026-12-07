import type { Proof } from "@/db/schema";
import { eachDate } from "./dates";

export type DayStatus = "upcoming" | "due" | "missed" | "submitted" | "accepted" | "flagged";

export type DayInfo = {
  date: string;
  status: DayStatus;
  proofId?: string;
  late?: boolean;
  hasVideo?: boolean;
  uploadedAt?: string;
  reviewComment?: string | null;
};

type ProofLite = Pick<Proof, "id" | "date" | "status" | "late" | "videoKey" | "uploadedAt" | "reviewComment">;

export function buildDays(start: string, end: string, proofs: ProofLite[], today: string): DayInfo[] {
  const byDate = new Map(proofs.map((p) => [p.date, p]));
  return eachDate(start, end).map((date) => {
    const p = byDate.get(date);
    if (p) {
      return {
        date,
        status: p.status,
        proofId: p.id,
        late: p.late,
        hasVideo: !!p.videoKey,
        uploadedAt: p.uploadedAt.toISOString(),
        reviewComment: p.reviewComment,
      };
    }
    return { date, status: date > today ? "upcoming" : date === today ? "due" : "missed" };
  });
}

export function summarize(days: DayInfo[]) {
  const s = { total: days.length, uploaded: 0, missed: 0, flagged: 0, due: 0, upcoming: 0 };
  for (const d of days) {
    if (d.status === "submitted" || d.status === "accepted") s.uploaded++;
    else if (d.status === "flagged") {
      s.uploaded++;
      s.flagged++;
    } else if (d.status === "missed") s.missed++;
    else if (d.status === "due") s.due++;
    else s.upcoming++;
  }
  return s;
}
