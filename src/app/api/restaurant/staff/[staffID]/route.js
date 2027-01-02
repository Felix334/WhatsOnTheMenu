import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOwnedRestaurant } from "@/lib/staffAuth";
import { roleAssignmentsSchema } from "@/lib/schemas/staffRole";
import { STAFF_INCLUDE, rolesBelongToRestaurant } from "../assignments";

async function findOwnStaff(restaurant, staffID) {
  if (!restaurant) return null;
  return prisma.restaurantStaff.findFirst({
    where: { id: staffID, restaurantId: restaurant.id },
  });
}

export async function PATCH(req, { params }) {
  const restaurant = await getOwnedRestaurant(req);
  const { staffID } = await params;
  const entry = await findOwnStaff(restaurant, staffID);
  if (!entry) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!restaurant.isPremium) {
    return NextResponse.json({ message: "Personalverwaltung gibt es nur im Premium-Tarif" }, { status: 403 });
  }

  // Der Owner darf NUR die Rollen ändern. `approved` (= Zustimmung
  // zur Rollenzuweisung) setzt ausschließlich der eingeladene User selbst über
  // /api/restaurant/staff/invitations/[staffID]. Sonst könnte ein Owner fremden
  // Accounts einseitig die globale Rolle überschreiben.
  const body = await req.json().catch(() => null);
  const parsed = roleAssignmentsSchema.safeParse(body?.assignments);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Ungültige Daten" }, { status: 400 });
  }
  if (!(await rolesBelongToRestaurant(parsed.data, restaurant.id))) {
    return NextResponse.json({ message: "Rolle nicht gefunden" }, { status: 400 });
  }

  // Zuweisungen komplett ersetzen; die alte feste Rolle entfällt dabei, sonst
  // blieben Rechte übrig, die der Owner nicht mehr sieht.
  const updated = await prisma.restaurantStaff.update({
    where: { id: staffID },
    data: {
      role: null,
      roleAssignments: { deleteMany: {}, create: parsed.data },
    },
    include: STAFF_INCLUDE,
  });

  return NextResponse.json({ staff: updated });
}

export async function DELETE(req, { params }) {
  const restaurant = await getOwnedRestaurant(req);
  const { staffID } = await params;
  const entry = await findOwnStaff(restaurant, staffID);
  if (!entry) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await prisma.restaurantStaff.delete({ where: { id: staffID } });

  if (entry.userId) {
    const remaining = await prisma.restaurantStaff.count({
      where: { userId: entry.userId, approved: true },
    });
    if (remaining === 0) {
      // Nur zurückstufen, wenn der Nutzer wirklich (nur) Staff ist.
      // Owner/Admin niemals anfassen – deren globale Rolle hängt nicht an einer
      // Restaurant-Mitgliedschaft.
      const target = await prisma.user.findUnique({
        where: { id: entry.userId },
        select: { role: true },
      });
      if (target?.role === "Staff") {
        await prisma.user.update({
          where: { id: entry.userId },
          data: { role: "User" },
        });
      }
    }
  }

  return NextResponse.json({ message: "Entfernt" });
}
