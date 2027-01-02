import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LEGACY_ROLE_PERMISSIONS, STAFF_PERMISSIONS } from "@/lib/schemas/staffRole";

/**
 * Rechte des eingeloggten Nutzers in einem Restaurant — bei jeder Anfrage frisch aus
 * der DB, nie aus dem JWT: entzogene und abgelaufene Rollen wirken dadurch sofort.
 */
export async function getStaffAccess(_req, restaurantId) {
  // Ohne ID würde Prisma den Filter weglassen und irgendeine Mitgliedschaft treffen.
  if (typeof restaurantId !== "string" || !restaurantId) return null;

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const userId = session.user.id;

  // Ob jemand Owner ist, entscheidet nur Restaurant.ownerId, nicht die globale Rolle:
  // Ein Owner kann in einem fremden Restaurant ganz normal als Personal arbeiten.
  const [restaurant, membership] = await Promise.all([
    prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { name: true, ownerId: true, owner: { select: { subscription: true } } },
    }),
    prisma.restaurantStaff.findFirst({
      where: { userId, restaurantId, approved: true },
      select: {
        role: true,
        roleAssignments: {
          where: {
            role: { restaurantId },
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
          select: { role: { select: { name: true, permissions: true } } },
        },
      },
    }),
  ]);

  if (!restaurant) return null;

  // Nur Professional-Restaurants dürfen das Staff-System nutzen
  if (restaurant.owner.subscription !== "Professional") return null;

  // Owner hat immer vollen Zugriff auf sein eigenes Restaurant
  if (restaurant.ownerId === userId) {
    return { role: "owner", roleNames: [], restaurantName: restaurant.name, permissions: STAFF_PERMISSIONS };
  }

  if (!membership) return null;

  // Mehrere Rollen addieren sich. Die alte feste Rolle zählt nur, solange der Owner
  // noch keine eigenen Rollen zugewiesen hat (danach ist sie null).
  const granted = new Set(LEGACY_ROLE_PERMISSIONS[membership.role] ?? []);
  for (const { role } of membership.roleAssignments) {
    for (const permission of role.permissions) granted.add(permission);
  }

  return {
    role: membership.role,
    roleNames: membership.roleAssignments.map(({ role }) => role.name),
    restaurantName: restaurant.name,
    permissions: [...granted],
  };
}

/** Wahr, wenn mindestens eines der Rechte vorliegt; ohne Angabe immer falsch. */
export function can(access, ...permissions) {
  return permissions.some((permission) => access?.permissions?.includes(permission));
}

/**
 * Restaurant des eingeloggten Owners. Rollen und Mitarbeiter verwaltet nur er —
 * bewusst kein vergebbares Recht, sonst könnte sich Personal selbst hochstufen.
 */
export async function getOwnedRestaurant(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.id || token.role !== "Owner") return null;

  const restaurant = await prisma.restaurant.findUnique({
    where: { ownerId: token.id },
    select: { id: true, owner: { select: { email: true, subscription: true } } },
  });
  if (!restaurant) return null;

  return { id: restaurant.id, ownerEmail: restaurant.owner.email, isPremium: restaurant.owner.subscription === "Professional" };
}
