import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOwnedRestaurant } from "@/lib/staffAuth";
import { staffInviteSchema } from "@/lib/schemas/staffRole";
import { STAFF_INCLUDE, rolesBelongToRestaurant } from "./assignments";

export async function GET(req) {
  const restaurant = await getOwnedRestaurant(req);
  if (!restaurant) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const staff = await prisma.restaurantStaff.findMany({
    where: { restaurantId: restaurant.id },
    include: STAFF_INCLUDE,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ staff });
}

export async function POST(req) {
  const restaurant = await getOwnedRestaurant(req);
  if (!restaurant) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  // Personalverwaltung ist ein Premium-Feature. Ohne diese Prüfung konnte jeder
  // Owner einladen, und die Annahme der Einladung hob den Eingeladenen
  // global auf die Rolle "Staff" — obwohl getStaffAccess ihm danach ohnehin
  // nichts erlaubt. Abo frisch aus der DB, nicht aus dem JWT.
  if (!restaurant.isPremium) {
    return NextResponse.json({ message: "Personalverwaltung gibt es nur im Premium-Tarif" }, { status: 403 });
  }

  const parsed = staffInviteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Ungültige Daten" }, { status: 400 });
  }
  const { email, assignments } = parsed.data;

  if (email.toLowerCase() === restaurant.ownerEmail?.toLowerCase()) {
    return NextResponse.json({ message: "Du kannst dich nicht selbst einladen" }, { status: 400 });
  }
  if (!(await rolesBelongToRestaurant(assignments, restaurant.id))) {
    return NextResponse.json({ message: "Rolle nicht gefunden" }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  try {
    const entry = await prisma.restaurantStaff.create({
      data: {
        email,
        restaurantId: restaurant.id,
        userId: existingUser?.id ?? null,
        approved: false,
        roleAssignments: { create: assignments },
      },
      include: STAFF_INCLUDE,
    });
    return NextResponse.json({ staff: entry }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json({ message: "Diese E-Mail-Adresse ist bereits im Team. Ändere die Rollen direkt beim Mitarbeiter." }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ message: "Serverfehler" }, { status: 500 });
  }
}
