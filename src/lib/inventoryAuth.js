import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { getStaffAccess, can } from "@/lib/staffAuth";

// Inventar (Bestand/Einkaufsliste/Lieferanten) ist ein Premium-Feature
// (nur Professional), serverseitig immer frisch aus der DB geprüft — nie
// aus dem JWT (Sicherheits-Grundsatz). Muster wie assertCalendarAccess.
//
// permissions: Rechte aus dem Permission-Enum, von denen Mitarbeiter mindestens
// eines brauchen. Ohne Angabe bekommt nur der Owner Zugriff (fail closed).
export async function assertInventoryAccess(req, restaurantId, ...permissions) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { ownerId: true, owner: { select: { subscription: true } } },
  });

  if (token.id && restaurant?.ownerId === token.id) {
    if (restaurant.owner.subscription !== "Professional") {
      return { ok: false, status: 403, message: "Inventar ist ein Premium-Feature" };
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
