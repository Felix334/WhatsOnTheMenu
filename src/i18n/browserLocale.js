// Sprache aus dem Browser des Besuchers — nur im Client aufrufen (nach dem Mount).
// Deutsch, wenn der Browser Deutsch an erster Stelle bevorzugt, sonst Englisch.
// Genutzt von der Gaeste-Speisekarte (MenuClient.js) und dem Cookie-Banner.
export function browserLocale() {
  if (typeof navigator === "undefined") return "de";
  const preferred = (navigator.languages?.[0] || navigator.language || "de").toLowerCase();
  return preferred.startsWith("de") ? "de" : "en";
}

// Eine Seite, deren Oberflaechensprache vom Layout abweicht (Gaeste-Speisekarte),
// setzt dieses Attribut auf <html>. Der Cookie-Banner richtet sich danach.
export const UI_LOCALE_ATTR = "data-ui-locale";
