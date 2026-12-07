import "server-only";
import { io } from "next/cache";
import { todayInNepal } from "./dates";

/**
 * Today's Nepal date for use while rendering a page. `io()` tells Next.js the
 * value is per-request, so it isn't baked into a prerendered shell.
 * (Server actions, route handlers and scripts can call todayInNepal() directly.)
 */
export async function renderToday(): Promise<string> {
  await io();
  return todayInNepal();
}
