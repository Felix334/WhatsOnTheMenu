import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStaffAccess } from "@/lib/staffAuth";

export const dynamic = "force-dynamic";

// Aktuelle Rechte des eingeloggten Nutzers je Restaurant — nur für die Anzeige.
// Verbindlich prüft jede Route selbst über getStaffAccess.
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // Eigenes Restaurant zuerst, dann alle, in denen der Nutzer als Personal arbeitet.
  const [own, memberships] = await Promise.all([
    prisma.restaurant.findUnique({ where: { ownerId: session.user.id }, select: { id: true } }),
    prisma.restaurantStaff.findMany({
      where: { userId: session.user.id, approved: true },
      select: { restaurantId: true },
    }),
  ]);
  const restaurantIds = new Set([...(own ? [own.id] : []), ...memberships.map((membership) => membership.restaurantId)]);

  const restaurants = [];
  for (const restaurantId of restaurantIds) {
    const access = await getStaffAccess(req, restaurantId);
    if (access) restaurants.push({ restaurantId, ...access });
  }

  return NextResponse.json({ restaurants });
}
