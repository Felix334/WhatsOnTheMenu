import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOwnedRestaurant } from "@/lib/staffAuth";
import { MAX_ROLES_PER_RESTAURANT, restaurantRoleSchema } from "@/lib/schemas/staffRole";

const ROLE_SELECT = { id: true, name: true, permissions: true };

export async function GET(req) {
  const restaurant = await getOwnedRestaurant(req);
  if (!restaurant) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const roles = await prisma.restaurantRole.findMany({
    where: { restaurantId: restaurant.id },
    select: ROLE_SELECT,
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ roles });
}

export async function POST(req) {
  const restaurant = await getOwnedRestaurant(req);
  if (!restaurant) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!restaurant.isPremium) {
    return NextResponse.json({ message: "Personalverwaltung gibt es nur im Premium-Tarif" }, { status: 403 });
  }

  const parsed = restaurantRoleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Ungültige Daten" }, { status: 400 });
  }

  try {
    const count = await prisma.restaurantRole.count({ where: { restaurantId: restaurant.id } });
    if (count >= MAX_ROLES_PER_RESTAURANT) {
      return NextResponse.json({ message: `Maximal ${MAX_ROLES_PER_RESTAURANT} Rollen möglich` }, { status: 403 });
    }

    const role = await prisma.restaurantRole.create({
      data: { ...parsed.data, restaurantId: restaurant.id },
      select: ROLE_SELECT,
    });
    return NextResponse.json({ role }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json({ message: "Eine Rolle mit diesem Namen gibt es schon" }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ message: "Serverfehler" }, { status: 500 });
  }
}
