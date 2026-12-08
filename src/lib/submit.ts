import { FORM_ENDPOINT } from "@/content/wedding";

export type SubmitResult = { status: "sent" } | { status: "coming-soon" } | { status: "error"; message: string };

/**
 * Sends a JSON payload to NEXT_PUBLIC_FORM_ENDPOINT (Formspree, Getform,
 * a Google Apps Script web app, etc.). With no endpoint configured, returns
 * "coming-soon" so the UI can show a friendly note instead of failing.
 */
export async function submitForm(kind: "rsvp" | "blessing", payload: Record<string, unknown>): Promise<SubmitResult> {
  if (!FORM_ENDPOINT) {
    await new Promise((r) => setTimeout(r, 500));
    return { status: "coming-soon" };
  }
  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ kind, ...payload, sentAt: new Date().toISOString() }),
    });
    if (!res.ok) return { status: "error", message: `The reply could not be sent (${res.status}). Please try again.` };
    return { status: "sent" };
  } catch {
    return { status: "error", message: "We could not reach the server. Check your connection and try again." };
  }
}

/** Trim and bound guest-entered text before sending or rendering. */
export const clean = (s: string, max = 200) => s.replace(/\s+/g, " ").trim().slice(0, max);
