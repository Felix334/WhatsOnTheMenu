import { z } from "zod";

// Rechte, die der Owner seinen Mitarbeitern über eigene Rollen geben kann.
// Von API und Rollen-Editor gemeinsam genutzt. Die Schlüssel müssen den Werten
// des Permission-Enums in prisma/schema.prisma entsprechen.
//
// Nur eintragen, was eine API-Route wirklich prüft UND wofür es unter /staff eine
// Oberfläche gibt — sonst schaltet der Owner etwas frei, das nichts bewirkt.
//
// `requires`: Recht, ohne das dieses nicht nutzbar ist (wird beim Speichern ergänzt).
export const STAFF_PERMISSION_GROUPS = [
  {
    key: "orders",
    name: "Bestellungen",
    nameEn: "Orders",
    permissions: [
      { key: "readOrder", name: "Bestellungen ansehen", nameEn: "View orders" },
      { key: "createOrder", name: "Bestellungen aufnehmen", nameEn: "Take orders" },
      { key: "confirmOrder", name: "Bestellungen annehmen", nameEn: "Accept orders", requires: "readOrder" },
      { key: "completeOrder", name: "Bestellungen abschließen", nameEn: "Complete orders", requires: "readOrder" },
    ],
  },
  {
    key: "availability",
    name: "Verfügbarkeit",
    nameEn: "Availability",
    permissions: [{ key: "editAvailability", name: "Gerichte als ausverkauft markieren", nameEn: "Mark dishes as sold out" }],
  },
  {
    key: "calendar",
    name: "Aktionen & Events",
    nameEn: "Offers & events",
    permissions: [
      { key: "readCalendar", name: "Einträge ansehen", nameEn: "View entries" },
      { key: "createEvent", name: "Einträge anlegen", nameEn: "Create entries", requires: "readCalendar" },
      { key: "editEvent", name: "Einträge bearbeiten", nameEn: "Edit entries", requires: "readCalendar" },
      { key: "deleteEvent", name: "Einträge löschen", nameEn: "Delete entries", requires: "readCalendar" },
    ],
  },
  {
    key: "inventory",
    name: "Lager",
    nameEn: "Inventory",
    permissions: [
      { key: "readInventory", name: "Bestand & Einkaufsliste ansehen", nameEn: "View stock & shopping list" },
      { key: "editStock", name: "Nur Bestand anpassen", nameEn: "Adjust stock only", requires: "readInventory" },
      { key: "createInventoryItem", name: "Artikel anlegen", nameEn: "Create items", requires: "readInventory" },
      { key: "editInventoryItem", name: "Artikel vollständig bearbeiten", nameEn: "Edit items fully", requires: "readInventory" },
      { key: "deleteInventoryItem", name: "Artikel löschen", nameEn: "Delete items", requires: "readInventory" },
    ],
  },
  {
    key: "suppliers",
    name: "Lieferanten",
    nameEn: "Suppliers",
    permissions: [
      { key: "readSupplier", name: "Lieferanten ansehen", nameEn: "View suppliers" },
      { key: "createSupplier", name: "Lieferanten anlegen", nameEn: "Create suppliers", requires: "readSupplier" },
      { key: "editSupplier", name: "Lieferanten bearbeiten", nameEn: "Edit suppliers", requires: "readSupplier" },
      { key: "deleteSupplier", name: "Lieferanten löschen", nameEn: "Delete suppliers", requires: "readSupplier" },
    ],
  },
];

const ALL = STAFF_PERMISSION_GROUPS.flatMap((group) => group.permissions);

export const STAFF_PERMISSIONS = ALL.map((permission) => permission.key);

const ORDER_PERMISSIONS = ["readOrder", "createOrder", "confirmOrder", "completeOrder"];

// Rechte der alten festen Rollen (RestaurantStaff.role). Gelten weiter, bis der Owner
// eigene Rollen zuweist, und dienen im Rollen-Editor als Vorlagen.
export const LEGACY_ROLE_PERMISSIONS = {
  waiter: ORDER_PERMISSIONS,
  kitchen: [...ORDER_PERMISSIONS, "editAvailability"],
  manager: STAFF_PERMISSIONS,
};

export const ROLE_TEMPLATES = [
  { key: "waiter", name: "Kellner", permissions: LEGACY_ROLE_PERMISSIONS.waiter },
  { key: "kitchen", name: "Küchenleitung", permissions: LEGACY_ROLE_PERMISSIONS.kitchen },
  { key: "manager", name: "Manager", permissions: LEGACY_ROLE_PERMISSIONS.manager },
];

/** Doppelte entfernen und vorausgesetzte Rechte ergänzen. */
export function withRequiredPermissions(permissions) {
  const selected = new Set(permissions);
  for (const { key, requires } of ALL) {
    if (requires && selected.has(key)) selected.add(requires);
  }
  return STAFF_PERMISSIONS.filter((key) => selected.has(key));
}

/** Rechte, die wegfallen müssen, wenn `key` abgewählt wird (inklusive `key`). */
export function dependentPermissions(key) {
  return [key, ...ALL.filter((permission) => permission.requires === key).map((permission) => permission.key)];
}

export const MAX_ROLES_PER_RESTAURANT = 30;

export const restaurantRoleSchema = z.object({
  name: z.string().trim().min(1, "Bitte einen Namen für die Rolle angeben").max(50, "Name zu lang"),
  permissions: z.array(z.enum(STAFF_PERMISSIONS)).min(1, "Bitte mindestens ein Recht auswählen").max(STAFF_PERMISSIONS.length).transform(withRequiredPermissions),
});

export const roleAssignmentsSchema = z
  .array(
    z.object({
      roleId: z.string().min(1).max(60),
      // null = dauerhaft
      expiresAt: z
        .string()
        .datetime({ offset: true, message: "Ungültiges Ablaufdatum" })
        .transform((value) => new Date(value))
        .refine((date) => date > new Date(), "Das Ablaufdatum muss in der Zukunft liegen")
        .nullable(),
    })
  )
  .max(MAX_ROLES_PER_RESTAURANT)
  .refine((list) => new Set(list.map((entry) => entry.roleId)).size === list.length, "Rolle doppelt zugewiesen");

export const staffInviteSchema = z.object({
  email: z.string().trim().email("Ungültige E-Mail-Adresse").max(200),
  assignments: roleAssignmentsSchema,
});
