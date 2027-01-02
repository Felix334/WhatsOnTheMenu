import { prisma } from "@/lib/prisma";

export const STAFF_INCLUDE = {
  user: { select: { name: true, email: true, image: true } },
  roleAssignments: { select: { roleId: true, expiresAt: true } },
};

/** Prüft, dass alle zugewiesenen Rollen zu diesem Restaurant gehören. */
export async function rolesBelongToRestaurant(assignments, restaurantId) {
  if (assignments.length === 0) return true;
  const count = await prisma.restaurantRole.count({
    where: { id: { in: assignments.map((entry) => entry.roleId) }, restaurantId },
  });
  return count === assignments.length;
}
