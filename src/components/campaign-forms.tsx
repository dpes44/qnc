"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { addBookings, createCampaign, deleteBooking } from "@/app/app/company/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BookingRowsEditor, newRow, rowsToBookings, type BookingRow, type Theatre } from "./booking-rows-editor";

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
    const res = rowsToBookings(rows);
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

export function AddBookingsForm({ campaignId, theatres }: { campaignId: string; theatres: Theatre[] }) {
  const [rows, setRows] = useState<BookingRow[]>(() => [newRow()]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = rowsToBookings(rows);
    if ("error" in res) return setError(res.error!);
    startTransition(async () => {
      const out = await addBookings({ campaignId, bookings: [...res.bookings] });
      if (out?.error) return setError(out.error);
      toast.success("Theatres added");
      setRows([newRow()]);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <BookingRowsEditor theatres={theatres} rows={rows} onChange={setRows} />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div>
        <Button type="submit" disabled={pending || !theatres.length}>
          {pending ? "Adding…" : "Add to campaign"}
        </Button>
      </div>
    </form>
  );
}

export function RemoveBookingButton({ bookingId, theatreName }: { bookingId: string; theatreName: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm(`Remove ${theatreName} from this campaign?`)) return;
        startTransition(async () => {
          const res = await deleteBooking(bookingId);
          if (res?.error) toast.error(res.error);
          else toast.success(`${theatreName} removed`);
        });
      }}
    >
      <Trash2 /> Remove
    </Button>
  );
}
