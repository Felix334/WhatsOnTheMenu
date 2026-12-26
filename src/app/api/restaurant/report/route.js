import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contentReportSchema } from "@/lib/schemas/contentReport";

// Meldung rechtswidriger Inhalte (Art. 16 DSA). Öffentlich, weil Gäste nicht
// eingeloggt sind. Es werden bewusst keine Mails verschickt — die Meldungen
// stehen im Admin-Bereich unter "Meldungen" (api/Admin/contentReports).
export async function POST(req) {
  const parsed = contentReportSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Ungültige Angaben" }, { status: 400 });
  }
  const { restaurantId, reason, name, email, company } = parsed.data;

  // Honeypot ausgefüllt → Bot; Erfolg vortäuschen, nichts speichern
  if (company) return NextResponse.json({ success: true });

  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { id: true, name: true },
    });
    if (!restaurant) {
      return NextResponse.json({ message: "Restaurant nicht gefunden" }, { status: 404 });
    }

    await prisma.contentReport.create({
      data: {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        reason,
        reporterName: name || null,
        reporterEmail: email || null,
      },
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Content report error:", err);
    return NextResponse.json({ message: "Meldung konnte nicht gespeichert werden" }, { status: 500 });
  }
}
