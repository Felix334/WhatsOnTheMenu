import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { getStaffAccess, can } from "@/lib/staffAuth";

// Kalender-Einträge (Aktionen/Events) sind ein Premium-Feature (Professional/Business),
// serverseitig immer frisch aus der DB geprüft — nie aus dem JWT (Sicherheits-Grundsatz).
// FreeTier/NoSubscription haben keinen Zugriff; Professional/Business haben je ein Limit.
export { CALENDAR_ENTRY_LIMITS } from "@/lib/calendarLimits";

//
// permissions: Rechte aus dem Permission-Enum, von denen Mitarbeiter mindestens
// eines brauchen. Ohne Angabe bekommt nur der Owner Zugriff (fail closed).
export async function assertCalendarAccess(req, restaurantId, ...permissions) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { ownerId: true, owner: { select: { subscription: true } } },
  });

  if (token.id && restaurant?.ownerId === token.id) {
    if (!["Professional", "Business"].includes(restaurant.owner.subscription)) {
      return { ok: false, status: 403, message: "Events sind ein Premium-Feature" };
    }

    return { ok: true, token, subscription: restaurant.owner.subscription, has: () => true };
  }

  // Nicht Owner dieses Restaurants: nur Staff mit passendem Recht (getStaffAccess prüft bereits
  // Restaurant-Zugehörigkeit, Owner-Abo "Professional" und approved-Flag)
  const access = await getStaffAccess(req, restaurantId);
  if (!can(access, ...permissions)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  return { ok: true, token, subscription: "Professional", has: (permission) => can(access, permission) };
}
