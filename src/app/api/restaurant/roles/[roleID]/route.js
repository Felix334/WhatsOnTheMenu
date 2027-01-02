import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOwnedRestaurant } from "@/lib/staffAuth";
import { restaurantRoleSchema } from "@/lib/schemas/staffRole";

export async function PATCH(req, { params }) {
  const restaurant = await getOwnedRestaurant(req);
  if (!restaurant) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!restaurant.isPremium) {
    return NextResponse.json({ message: "Personalverwaltung gibt es nur im Premium-Tarif" }, { status: 403 });
  }

  const { roleID } = await params;
  const parsed = restaurantRoleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Ungültige Daten" }, { status: 400 });
  }

  try {
    // restaurantId im Filter: eine fremde Rolle trifft nichts.
    const result = await prisma.restaurantRole.updateMany({
      where: { id: roleID, restaurantId: restaurant.id },
      data: parsed.data,
    });
    if (result.count === 0) {
      return NextResponse.json({ message: "Rolle nicht gefunden" }, { status: 404 });
    }
    return NextResponse.json({ role: { id: roleID, ...parsed.data } });
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json({ message: "Eine Rolle mit diesem Namen gibt es schon" }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ message: "Serverfehler" }, { status: 500 });
  }
}

// Zuweisungen der Rolle verschwinden per onDelete: Cascade mit.
export async function DELETE(req, { params }) {
  const restaurant = await getOwnedRestaurant(req);
  if (!restaurant) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { roleID } = await params;
  try {
    const result = await prisma.restaurantRole.deleteMany({ where: { id: roleID, restaurantId: restaurant.id } });
    if (result.count === 0) {
      return NextResponse.json({ message: "Rolle nicht gefunden" }, { status: 404 });
    }
    return NextResponse.json({ message: "Rolle gelöscht" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Serverfehler" }, { status: 500 });
  }
}
