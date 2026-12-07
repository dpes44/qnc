"use client";

import { useState } from "react";
import type { DayInfo } from "@/lib/proof-status";
import { cn } from "@/lib/utils";
import { BookingCalendar } from "./booking-calendar";
import { ProofDialog } from "./proof-dialog";
import { UploadDialog } from "./upload-dialog";

/** Company / admin view: click an uploaded day to watch and review the proof. */
export function ReviewCalendar({
  days,
  today,
  subtitle,
  canReview,
}: {
  days: DayInfo[];
  today: string;
  subtitle: string;
  canReview: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  // Look the day up from fresh props so the dialog reflects updates after a review.
  const day = days.find((d) => d.date === selected) ?? null;
  return (
    <>
      <BookingCalendar days={days} today={today} isClickable={(d) => !!d.proofId} onSelect={(d) => setSelected(d.date)} />
      <ProofDialog day={day} subtitle={subtitle} canReview={canReview} onClose={() => setSelected(null)} />
    </>
  );
}

/** Theatre view: click today or a past day to upload (or replace) its proof. */
export function UploadCalendar({
  bookingId,
  days,
  today,
  subtitle,
}: {
  bookingId: string;
  days: DayInfo[];
  today: string;
  subtitle: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const day = days.find((d) => d.date === selected) ?? null;
  return (
    <>
      <BookingCalendar days={days} today={today} isClickable={(d) => d.date <= today} onSelect={(d) => setSelected(d.date)} />
      <UploadDialog bookingId={bookingId} day={day} subtitle={subtitle} onClose={() => setSelected(null)} />
    </>
  );
}

/** Big "upload today's video" button that opens the same dialog. */
export function UploadTodayButton({
  bookingId,
  day,
  subtitle,
  className,
  children,
}: {
  bookingId: string;
  day: DayInfo;
  subtitle: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 text-base font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90",
          className,
        )}
      >
        {children}
      </button>
      <UploadDialog bookingId={bookingId} day={open ? day : null} subtitle={subtitle} onClose={() => setOpen(false)} />
    </>
  );
}
