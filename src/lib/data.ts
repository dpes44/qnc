import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, schema } from "@/db";
import type { CurrentUser } from "./auth";
import { buildDays, summarize } from "./proof-status";
import { renderToday } from "./today";

const { campaigns, bookings, proofs, organizations } = schema;
const theatres = alias(organizations, "theatres");
const companies = alias(organizations, "companies");

const proofFields = {
  id: proofs.id,
  bookingId: proofs.bookingId,
  date: proofs.date,
  status: proofs.status,
  late: proofs.late,
  videoKey: proofs.videoKey,
  uploadedAt: proofs.uploadedAt,
  reviewComment: proofs.reviewComment,
};

async function proofsFor(bookingIds: string[]) {
  if (!bookingIds.length) return [];
  return db.select(proofFields).from(proofs).where(inArray(proofs.bookingId, bookingIds));
}

/** Campaign list with per-campaign progress. Pass companyId to restrict to one company. */
export async function listCampaigns(companyId?: string) {
  const rows = await db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      createdAt: campaigns.createdAt,
      companyId: campaigns.companyId,
      companyName: companies.name,
    })
    .from(campaigns)
    .innerJoin(companies, eq(companies.id, campaigns.companyId))
    .where(companyId ? eq(campaigns.companyId, companyId) : undefined)
    .orderBy(desc(campaigns.createdAt));

  if (!rows.length) return [];
  const bookingRows = await db
    .select()
    .from(bookings)
    .where(inArray(bookings.campaignId, rows.map((r) => r.id)));
  const proofRows = await proofsFor(bookingRows.map((b) => b.id));
  const today = await renderToday();

  return rows.map((c) => {
    const bs = bookingRows.filter((b) => b.campaignId === c.id);
    const days = bs.flatMap((b) => buildDays(b.startDate, b.endDate, proofRows.filter((p) => p.bookingId === b.id), today));
    const start = bs.map((b) => b.startDate).sort()[0] ?? null;
    const end = bs.map((b) => b.endDate).sort().at(-1) ?? null;
    return { ...c, theatreCount: new Set(bs.map((b) => b.theatreId)).size, start, end, summary: summarize(days) };
  });
}

/** Full campaign detail, or null if the viewer may not see it. */
export async function getCampaign(campaignId: string, viewer: CurrentUser) {
  const [c] = await db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      notes: campaigns.notes,
      createdAt: campaigns.createdAt,
      companyId: campaigns.companyId,
      companyName: companies.name,
    })
    .from(campaigns)
    .innerJoin(companies, eq(companies.id, campaigns.companyId))
    .where(eq(campaigns.id, campaignId))
    .limit(1);
  if (!c) return null;
  if (viewer.role === "theatre") return null;
  if (viewer.role === "company" && viewer.organizationId !== c.companyId) return null;

  const bookingRows = await db
    .select({
      id: bookings.id,
      theatreId: bookings.theatreId,
      theatreName: theatres.name,
      theatreCity: theatres.city,
      startDate: bookings.startDate,
      endDate: bookings.endDate,
    })
    .from(bookings)
    .innerJoin(theatres, eq(theatres.id, bookings.theatreId))
    .where(eq(bookings.campaignId, campaignId))
    .orderBy(asc(theatres.name), asc(bookings.startDate));

  const proofRows = await proofsFor(bookingRows.map((b) => b.id));
  const today = await renderToday();
  return {
    ...c,
    today,
    bookings: bookingRows.map((b) => {
      const days = buildDays(b.startDate, b.endDate, proofRows.filter((p) => p.bookingId === b.id), today);
      return { ...b, days, summary: summarize(days) };
    }),
  };
}

/** Bookings for one theatre, newest first, with progress. */
export async function listTheatreBookings(theatreId: string) {
  const rows = await db
    .select({
      id: bookings.id,
      startDate: bookings.startDate,
      endDate: bookings.endDate,
      campaignName: campaigns.name,
      companyName: companies.name,
    })
    .from(bookings)
    .innerJoin(campaigns, eq(campaigns.id, bookings.campaignId))
    .innerJoin(companies, eq(companies.id, campaigns.companyId))
    .where(eq(bookings.theatreId, theatreId))
    .orderBy(desc(bookings.endDate));

  const proofRows = await proofsFor(rows.map((r) => r.id));
  const today = await renderToday();
  return rows.map((b) => {
    const days = buildDays(b.startDate, b.endDate, proofRows.filter((p) => p.bookingId === b.id), today);
    const todayInfo = days.find((d) => d.date === today);
    return { ...b, summary: summarize(days), todayStatus: todayInfo?.status ?? null };
  });
}

export async function getTheatreBooking(bookingId: string, theatreId: string) {
  const [b] = await db
    .select({
      id: bookings.id,
      startDate: bookings.startDate,
      endDate: bookings.endDate,
      campaignName: campaigns.name,
      campaignNotes: campaigns.notes,
      companyName: companies.name,
    })
    .from(bookings)
    .innerJoin(campaigns, eq(campaigns.id, bookings.campaignId))
    .innerJoin(companies, eq(companies.id, campaigns.companyId))
    .where(and(eq(bookings.id, bookingId), eq(bookings.theatreId, theatreId)))
    .limit(1);
  if (!b) return null;
  const today = await renderToday();
  const days = buildDays(b.startDate, b.endDate, await proofsFor([b.id]), today);
  return { ...b, today, days, summary: summarize(days) };
}

/**
 * Loads a proof with the ids needed for access checks, or null if the viewer
 * may not see it.
 */
export async function getProofForViewer(proofId: string, viewer: CurrentUser) {
  const [p] = await db
    .select({
      id: proofs.id,
      date: proofs.date,
      videoKey: proofs.videoKey,
      thumbnailKey: proofs.thumbnailKey,
      bookingId: proofs.bookingId,
      theatreId: bookings.theatreId,
      companyId: campaigns.companyId,
      campaignId: campaigns.id,
    })
    .from(proofs)
    .innerJoin(bookings, eq(bookings.id, proofs.bookingId))
    .innerJoin(campaigns, eq(campaigns.id, bookings.campaignId))
    .where(eq(proofs.id, proofId))
    .limit(1);
  if (!p) return null;
  if (viewer.role === "admin") return p;
  if (viewer.role === "company" && viewer.organizationId === p.companyId) return p;
  if (viewer.role === "theatre" && viewer.organizationId === p.theatreId) return p;
  return null;
}

export async function listTheatres(onlyActive = true) {
  return db
    .select({ id: organizations.id, name: organizations.name, city: organizations.city })
    .from(organizations)
    .where(
      onlyActive
        ? and(eq(organizations.type, "theatre"), eq(organizations.active, true))
        : eq(organizations.type, "theatre"),
    )
    .orderBy(asc(organizations.name));
}
