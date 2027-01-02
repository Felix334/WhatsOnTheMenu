// Regressionstest (ohne DB) für die Privilege-Escalation-Lücke in
// /api/user/profil/updateRestaurant: Ein eingeloggter Owner konnte über ein
// verschachteltes Location-Objekt (location -> restaurant -> owner -> role)
// sein eigenes User.role auf "Admin" schreiben.
//
// locationUpdateSchema muss alle unbekannten Schlüssel entfernen, sodass nur
// die Adressfelder in prisma.location.update({ data }) landen.
//
// Laufen lassen:  node scripts/security/location-whitelist.test.mjs
// Exit-Code 0 = bestanden, 1 = Lücke offen.

import { locationUpdateSchema } from "../../src/lib/schemas/restaurant.js";

let failed = 0;
const check = (name, ok) => {
  console.log(`${ok ? "✓" : "✗"} ${name}`);
  if (!ok) failed++;
};

// 1) Der eigentliche Angriff: verschachtelter Schreibpfad auf owner.role.
const attack = locationUpdateSchema.parse({
  id: "loc_123",
  city: "TestStadt",
  restaurant: { update: { owner: { update: { role: "Admin" } } } },
});
check("verschachteltes 'restaurant' wird entfernt", attack.restaurant === undefined);
check("kein 'owner' im Ergebnis", attack.owner === undefined);
check("kein 'role' im Ergebnis", attack.role === undefined);
check(
  "nur Whitelist-Felder bleiben übrig",
  JSON.stringify(Object.keys(attack).sort()) === JSON.stringify(["city", "id"])
);

// 2) Weitere Relationen, die nicht durchrutschen dürfen.
const attack2 = locationUpdateSchema.parse({
  street: "Hauptstr.",
  restaurantId: "anderes_restaurant", // Besitzwechsel-Versuch
  reservation: { create: { phoneNumber: "x" } },
});
check("'restaurantId' wird entfernt", attack2.restaurantId === undefined);
check("'reservation' wird entfernt", attack2.reservation === undefined);

// 3) Legitime Eingabe bleibt vollständig erhalten.
const legit = locationUpdateSchema.parse({
  id: "loc_1",
  street: "Marktplatz 1",
  houseNumber: "12a",
  city: "Köln",
  postalCode: "50667",
  country: "DE",
});
check(
  "legitime Adressfelder bleiben erhalten",
  legit.street === "Marktplatz 1" && legit.city === "Köln" && legit.country === "DE" && legit.id === "loc_1"
);

if (failed === 0) {
  console.log("\nAlle Prüfungen bestanden — die Lücke ist geschlossen.");
  process.exit(0);
} else {
  console.error(`\n${failed} Prüfung(en) fehlgeschlagen — LÜCKE OFFEN.`);
  process.exit(1);
}
