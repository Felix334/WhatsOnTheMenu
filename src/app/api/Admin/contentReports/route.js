import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({ id: z.string().min(1).max(64), handled: z.boolean() });
const deleteSchema = updateSchema.pick({ id: true });

// Zusätzlich zur Middleware — jede Route prüft die Rolle selbst
async function isAdmin(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  return token?.role === "Admin";
}

export async function GET(req) {
  if (!(await isAdmin(req))) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    // Offene zuerst (handledAt = null), darin die neuesten oben
    const reports = await prisma.contentReport.findMany({
      orderBy: [{ handledAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }],
      take: 200,
    });
    return NextResponse.json({ reports });
  } catch (err) {
    console.error("Content reports error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req) {
  if (!(await isAdmin(req))) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const parsed = updateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Ungültige Angaben" }, { status: 400 });

  try {
    const report = await prisma.contentReport.update({
      where: { id: parsed.data.id },
      data: { handledAt: parsed.data.handled ? new Date() : null },
    });
    return NextResponse.json({ report });
  } catch (err) {
    if (err?.code === "P2025") return NextResponse.json({ message: "Meldung nicht gefunden" }, { status: 404 });
    console.error("Content report update error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!(await isAdmin(req))) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const parsed = deleteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Ungültige Angaben" }, { status: 400 });

  try {
    // Nur erledigte Meldungen — eine offene darf nie ungeprüft verschwinden
    const { count } = await prisma.contentReport.deleteMany({
      where: { id: parsed.data.id, handledAt: { not: null } },
    });
    if (count === 0) {
      return NextResponse.json({ message: "Meldung nicht gefunden oder noch offen" }, { status: 409 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Content report delete error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
