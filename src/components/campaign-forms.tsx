"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CalendarRange, Plus, Trash2 } from "lucide-react";
import { addBookings, createCampaign, deleteBooking, updateBookingDates } from "@/app/app/company/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { DateSpan } from "@/lib/booking-overlap";
import { BookingRowsEditor, newRow, rowsToBookings, type BookingRow, type Theatre } from "./booking-rows-editor";
import { ConfirmButton } from "./confirm-button";
import { DateRangePicker, type IsoRange } from "./date-range-picker";

export function NewCampaignForm({ theatres }: { theatres: Theatre[] }) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<BookingRow[]>(() => [newRow()]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("Give the campaign a name.");
    const res = rowsToBookings(rows, theatres);
    if ("error" in res) return setError(res.error!);
    startTransition(async () => {
      // On success the action redirects to the new campaign.
      const out = await createCampaign({ name, notes, bookings: [...res.bookings] });
      if (out?.error) setError(out.error);
    });
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-6">
      <div className="grid gap-2">
        <Label htmlFor="name">Campaign name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Xtreme Dashain 2026" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="notes">Notes for theatres (optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Which ad to play, before which shows, anything the theatre should know…"
        />
      </div>
      <div className="grid gap-2">
        <Label>Theatres and dates</Label>
        <p className="text-sm text-muted-foreground">
          Pick each theatre and the dates it should show the ad. The theatre uploads a proof video for every date.
        </p>
        <BookingRowsEditor theatres={theatres} rows={rows} onChange={setRows} />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div>
        <Button type="submit" size="lg" disabled={pending || !theatres.length}>
          {pending ? "Creating…" : "Create campaign"}
        </Button>
      </div>
    </form>
  );
}

export function AddBookingsForm({
  campaignId,
  theatres,
  taken,
  onDone,
}: {
  campaignId: string;
  theatres: Theatre[];
  taken?: DateSpan[];
  onDone?: () => void;
}) {
  const [rows, setRows] = useState<BookingRow[]>(() => [newRow()]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = rowsToBookings(rows, theatres, taken);
    if ("error" in res) return setError(res.error!);
    startTransition(async () => {
      const out = await addBookings({ campaignId, bookings: [...res.bookings] });
      if (out?.error) return setError(out.error);
      toast.success("Theatres added");
      setRows([newRow()]);
      onDone?.();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <BookingRowsEditor theatres={theatres} rows={rows} onChange={setRows} taken={taken} />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div>
        <Button type="submit" disabled={pending || !theatres.length}>
          {pending ? "Adding…" : "Add to campaign"}
        </Button>
      </div>
    </form>
  );
}

/** "Add theatres" button that opens the add form in a popup. */
export function AddTheatresDialog({
  campaignId,
  theatres,
  taken,
}: {
  campaignId: string;
  theatres: Theatre[];
  taken: DateSpan[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
      <DialogTrigger render={<Button />}>
        <Plus /> Add theatres
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add theatres</DialogTitle>
        </DialogHeader>
        <AddBookingsForm campaignId={campaignId} theatres={theatres} taken={taken} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** "Edit dates" button: change the dates one theatre runs the ad. */
export function EditBookingDates({
  bookingId,
  theatreName,
  startDate,
  endDate,
  blocked,
}: {
  bookingId: string;
  theatreName: string;
  startDate: string;
  endDate: string;
  /** The theatre's other ranges in this campaign. */
  blocked: { startDate: string; endDate: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<IsoRange>({ from: startDate, to: endDate });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    if (!range.from || !range.to) return setError("Pick a start and an end date.");
    setError(null);
    startTransition(async () => {
      const res = await updateBookingDates({ bookingId, startDate: range.from!, endDate: range.to! });
      if (res?.error) return setError(res.error);
      toast.success(`Dates updated for ${theatreName}`);
      setOpen(false);
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setRange({ from: startDate, to: endDate });
          setError(null);
        }
      }}
    >
      <DialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Edit dates" title="Edit dates" />}>
        <CalendarRange />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit dates</DialogTitle>
          <DialogDescription>{theatreName}</DialogDescription>
        </DialogHeader>
        <DateRangePicker value={range} onChange={setRange} blocked={blocked} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={save} disabled={pending}>
            {pending ? "Saving…" : "Save dates"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function RemoveBookingButton({ bookingId, theatreName }: { bookingId: string; theatreName: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <ConfirmButton
      render={
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Remove"
          title="Remove"
          className="text-destructive"
          disabled={pending}
        />
      }
      title={`Remove ${theatreName} from this campaign?`}
      confirmLabel="Remove"
      onConfirm={() =>
        startTransition(async () => {
          const res = await deleteBooking(bookingId);
          if (res?.error) toast.error(res.error);
          else toast.success(`${theatreName} removed`);
        })
      }
    >
      <Trash2 />
    </ConfirmButton>
  );
}
