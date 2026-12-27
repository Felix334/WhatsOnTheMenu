// /llms.txt — Kurzbeschreibung der Plattform fuer KI-Agenten und -Crawler
// (Vorschlag llmstxt.org, kein offizieller Standard).
//
// Tarife, Preise und Leistungen kommen bewusst aus src/i18n/en.js — dieselbe
// Quelle wie /pricing. So kann die Datei nie andere Preise nennen als die
// Website. Nur der Fliesstext unten ist von Hand gepflegt: bei neuen
// Hauptfunktionen, neuen oeffentlichen Seiten oder geaenderter Ausrichtung
// hier mitziehen.
//
// Statisch beim Build erzeugt, kein DB-Zugriff. Die Middleware laesst *.txt
// ohnehin durch (matcher), robots.txt erlaubt den Pfad.

import en from "@/i18n/en";
import { localizedPath } from "@/i18n/config";

export const dynamic = "force-static";

const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://www.whatisonmymenu.com").replace(/\/+$/, "");

const url = (path, locale = "en") => `${baseUrl}${localizedPath(path, locale)}`;

// Reihenfolge wie auf /pricing: von klein nach gross.
function planSection() {
  const { tiers, perMonth } = en.tierChooser;
  return ["free", "business", "professional"]
    .map((key) => {
      const tier = tiers[key];
      const price = tier.price ? `${tier.price}${perMonth}` : "coming soon, not yet bookable";
      const features = tier.features.map((f) => `  - ${f}`).join("\n");
      return `### ${tier.name} (${price})\n\n${features}`;
    })
    .join("\n\n");
}

function buildLlmsTxt() {
  return `# WhatIsOnMyMenu

> ${en.home.hero.subtitle} Built for restaurants, cafés and bars, in Germany and the rest of Europe. Guests need no app and no account.

WhatIsOnMyMenu is a browser-based SaaS for restaurant owners. The owner builds the menu in a web editor (categories, dishes, prices, size variants, EU allergens and additives), and the platform generates a QR code that opens the menu on the guest's phone. Changes are live right after saving; the QR code never changes.

Owners who don't want to enter the menu themselves can have it built for them free of charge: they email their current menu (PDF or photos) to support@whatisonmymenu.com, and receive a link to take over the finished menu in their own account. The menu is handed over on the Free plan; no paid plan is required.

The service is run by a single founder in Germany. The site is available in English (no URL prefix) and German (\`/de\`). Terms of service, privacy policy and withdrawal policy exist only in German, and the German wording of the legal notice is binding.

## Plans

${planSection()}

All paid plans are billed monthly via Stripe and can be cancelled monthly.

## Main pages

- [Home](${url("/")}): Overview of the product, features and FAQ
- [Pricing](${url("/pricing")}): All plans compared, with checkout
- [How it works](${url("/WieFunktionierts")}): Step-by-step guide to setting up a QR code menu
- [Sign up](${url("/ErstelleRestaurantAccount")}): Pick a plan and create a restaurant account (Google sign-in; the Free plan needs no credit card)
- [About us](${url("/UnserTeam")}): Who runs the platform
- [Legal notice](${url("/Impressum")}): Provider information

## German versions

- [Startseite](${url("/", "de")})
- [Preise](${url("/pricing", "de")})
- [So funktioniert's](${url("/WieFunktionierts", "de")})

## Optional

- [Terms of service (German)](${baseUrl}/AGBs)
- [Privacy policy (German)](${baseUrl}/privacy)
- [Withdrawal policy (German)](${baseUrl}/Widerruf)
- Support: support@whatisonmymenu.com
`;
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
