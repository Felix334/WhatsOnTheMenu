import { z } from "zod";

// Meldung rechtswidriger Inhalte auf einer Speisekarte (Art. 16 DSA) —
// gemeinsam von Dialog (ReportContentDialog.js) und api/restaurant/report genutzt.
export const REPORT_LIMITS = { reasonMin: 10, reason: 3000, name: 100, email: 254 };

export const contentReportSchema = z.object({
  restaurantId: z.string().min(1).max(64),
  reason: z.string().trim().min(REPORT_LIMITS.reasonMin).max(REPORT_LIMITS.reason),
  // Name und E-Mail bewusst optional: Bei Meldungen zu Kindesmissbrauch dürfen
  // sie laut Art. 16 Abs. 2 lit. c DSA nicht verlangt werden.
  name: z.string().trim().max(REPORT_LIMITS.name).optional().or(z.literal("")),
  email: z.string().trim().email().max(REPORT_LIMITS.email).optional().or(z.literal("")),
  goodFaith: z.literal(true),
  // Honeypot: für Menschen unsichtbar, Bots füllen es aus
  company: z.string().max(200).optional(),
});
