import { z } from "zod";

// Testmail aus dem Admin-Dashboard — gemeinsam von Formular und Server Action genutzt
export const ADMIN_MAIL_LIMITS = { subject: 200, text: 10000 };

export const adminMailSchema = z.object({
  to: z.string().trim().email("Ungültige E-Mail-Adresse"),
  subject: z
    .string()
    .trim()
    .min(1, "Betreff fehlt")
    .max(ADMIN_MAIL_LIMITS.subject, `Betreff max. ${ADMIN_MAIL_LIMITS.subject} Zeichen`)
    // Zeilenumbrüche im Betreff verhindern (Header-Injection)
    .refine((s) => !/[\r\n]/.test(s), "Betreff darf keine Zeilenumbrüche enthalten"),
  text: z
    .string()
    .trim()
    .min(1, "Text fehlt")
    .max(ADMIN_MAIL_LIMITS.text, `Text max. ${ADMIN_MAIL_LIMITS.text} Zeichen`),
});
