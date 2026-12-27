import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import QRCode from "qrcode";

import { getDictionary, localizedPath } from "@/i18n";
import { DEMO_MENU_URL } from "@/app/components/HomeSections";
import FooterPart from "@/app/components/footerPart";
import SpeiseKarteHandyNeu from "@/app/components/img/Menu_Smartphone.png";
import SpeiseKarteLaptopNeu from "@/app/components/img/Laptop_mit_elegantem_Restaurant_menu_englisch.png";
import HomeNavActions from "./HomeNavActions";

// Startseite aller Sprachen (seit Dez 2026; die alte liegt als Archiv unter
// /Test/alte-startseite). Idee: die Seite sieht aus wie das,
// was sie ersetzt — eine gedruckte Speisekarte. Papierton, Serifenschrift,
// Linien statt Karten, Preise mit Punktlinien. Tarif-Leistungen, Schritte und
// FAQ kommen aus de.js/en.js, damit sie mit der echten Startseite uebereinstimmen;
// die seiteneigenen Texte stehen unten in COPY (beide Sprachen, gleiche Schluessel).
// Neue Sprache: COPY um denselben Satz Schluessel ergaenzen.
//
// Server-Komponente: alles ist statisches HTML (gut fuer Google). Interaktiv ist
// nur die Kopfzeile rechts (HomeNavActions).

const serif = Fraunces({ subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], variable: "--font-menu" });

const PAPER = "#f4eee3";
const INK = "#1d1a16";
const WINE = "#7a1f1f";

const COPY = {
  de: {
    nav: { steps: "So geht's", pricing: "Preise", faq: "Fragen", login: "Anmelden" },
    hero: {
      eyebrow: "Digitale Speisekarte per QR-Code",
      titleA: "Ihre Karte,",
      titleB: "ohne Druckerei.",
      text: "Sie tragen Gerichte, Preise und Allergene in ein Formular ein. Ihre Gäste scannen den QR-Code am Tisch und sehen die Karte im Browser. Ändern Sie morgen einen Preis, sieht man das übermorgen nicht erst, sondern sofort.",
      cta: "Kostenlos anlegen",
      demo: "Erst mal eine Beispielkarte ansehen",
      note: "Bis 80 Gerichte kostenlos. Keine Kreditkarte, kein Vertrag.",
      caption: "Die Demo-Karte, so wie ein Gast sie auf dem Handy sieht.",
    },
    qr: {
      eyebrow: "Selbst ausprobieren",
      title: "Scannen Sie den Code mit Ihrem Handy.",
      text: "Öffnen Sie die Kamera und halten Sie sie auf den Code. Ihre Gäste erleben es am Tisch genauso: kein App-Download, keine Anmeldung, die Karte öffnet sich direkt im Browser.",
      points: [
        "Der QR-Code wird beim Anlegen automatisch erstellt, auch im kostenlosen Tarif.",
        "Er bleibt immer derselbe. Sie ändern die Karte, nicht den Aufsteller.",
        "Im Dashboard erstellen Sie Tischaufsteller mit Tischnummer, fertig zum Ausdrucken.",
      ],
      mobile: "Schon auf dem Handy? Beispielkarte direkt öffnen",
      cardRestaurant: "Demo-Restaurant",
      cardTitle: "Speisekarte",
      cardTable: "Tisch 4",
      cardHint: "Code scannen · Karte ansehen",
      qrAlt: "QR-Code, der die Demo-Speisekarte öffnet",
    },
    beforeAfter: {
      title: "Was sich im Alltag ändert",
      before: "Mit gedruckter Karte",
      after: "Mit WhatIsOnMyMenu",
      rows: [
        ["Ein Preis ändert sich", "Neue Karten drucken lassen, alte wegwerfen.", "Im Editor ändern, speichern. Der QR-Code bleibt derselbe."],
        ["Ein Gast fragt nach Allergenen", "Jemand sucht den Ordner hinter der Theke.", "Steht direkt beim Gericht, alle 14 nach EU-Verordnung 1169/2011."],
        ["Die Saisonkarte kommt", "Satz, Korrektur, Druckerei, eine Woche warten.", "Kategorie anlegen, Gerichte eintragen, am selben Abend live."],
        ["Die Karten sind abgegriffen", "Neu laminieren. Oder so lassen.", "Die Karte liegt auf dem Handy des Gastes. Da wird nichts fleckig."],
      ],
    },
    screens: {
      title: "Gleiche Karte, jeder Bildschirm.",
      textA: "Auf dem Handy am Tisch, auf dem Laptop zu Hause, wenn jemand schon vorher schauen will, was es gibt. Sie pflegen die Karte einmal, die Darstellung passt sich an.",
      textB: "Schrift und Farben wählen Sie selbst. Ab Plus läuft die Karte auf Wunsch unter einer eigenen Adresse.",
    },
    steps: { title: "So kommen Sie hin", guide: "Ausführliche Anleitung" },
    service: {
      eyebrow: "Keine Zeit zum Abtippen?",
      title: "Wir bauen Ihre Karte. Kostenlos.",
      text: "Sie schicken uns Ihre jetzige Speisekarte, wir legen daraus die digitale an. Danach gehört sie Ihnen, und Sie ändern Preise und Gerichte selbst, wann immer Sie wollen.",
      points: [
        ["Karte schicken", "Ein PDF oder gut lesbare Fotos per E-Mail genügen."],
        ["Wir tragen alles ein", "Kategorien, Gerichte und Preise, dazu Farben und Schrift passend zu Ihrem Restaurant. Allergene übernehmen wir nach Ihren Angaben."],
        ["Prüfen und übernehmen", "Sie bekommen einen Link, melden sich mit Google an, und die Karte liegt in Ihrem Konto."],
      ],
      cta: "Karte kostenlos bauen lassen",
      note: "Das Anlegen kostet Sie nichts, und Sie gehen damit kein Abo ein.",
      mailSubject: "Speisekarte kostenlos bauen lassen",
    },
    pricing: {
      eyebrow: "Tarife",
      title: "Die Preiskarte",
      freeNote: "zum Anfangen",
      freePrice: "0 €",
      plusNote: "im Monat, monatlich kündbar",
      plusPrice: "7,99 €",
      premiumNote: "in Vorbereitung",
      premiumPrice: "bald",
      inheritsFree: "Alles aus Free",
      inheritsPlus: "Alles aus Plus",
      plusSuffix: "Dazu alles aus Free.",
      premiumSuffix: "Dazu alles aus Plus.",
      cta: "Mit Free anfangen",
      details: "Alle Details zu den Tarifen",
    },
    faq: { title: "Fragen, die oft kommen", missingA: "Etwas fehlt? Schreiben Sie an" },
    note: {
      text: "Hinter WhatIsOnMyMenu steht kein Konzern und keine Hotline, sondern eine Person. Wenn etwas nicht funktioniert oder Ihnen eine Funktion fehlt, landet Ihre Mail direkt bei mir.",
      signature: "Felix Mayer, Gründer",
      more: "Mehr über das Projekt",
    },
  },
  en: {
    nav: { steps: "How it works", pricing: "Pricing", faq: "Questions", login: "Log in" },
    hero: {
      eyebrow: "Digital QR code menus",
      titleA: "Your menu,",
      titleB: "no print shop.",
      text: "You type your dishes, prices and allergens into a form. Guests scan the QR code at the table and the menu opens in their browser. Change a price tomorrow and it shows up right away, not after the next print run.",
      cta: "Start for free",
      demo: "See a sample menu first",
      note: "Up to 80 dishes free. No credit card, no contract.",
      caption: "The demo menu, as a guest sees it on their phone.",
    },
    qr: {
      eyebrow: "Try it yourself",
      title: "Scan the code with your phone.",
      text: "Open your camera and point it at the code. That's exactly what your guests do at the table: no app to download, no sign-up, the menu opens straight in the browser.",
      points: [
        "Your QR code is created automatically when you sign up, on the free plan too.",
        "It never changes. You update the menu, not the table card.",
        "In the dashboard you can make table cards with table numbers, ready to print.",
      ],
      mobile: "Already on your phone? Open the sample menu",
      cardRestaurant: "Demo restaurant",
      cardTitle: "Menu",
      cardTable: "Table 4",
      cardHint: "Scan the code · see the menu",
      qrAlt: "QR code that opens the demo menu",
    },
    beforeAfter: {
      title: "What changes day to day",
      before: "With a printed menu",
      after: "With WhatIsOnMyMenu",
      rows: [
        ["A price changes", "Reprint every menu, throw the old ones away.", "Change it in the editor, save. The QR code stays the same."],
        ["A guest asks about allergens", "Someone goes looking for the binder behind the bar.", "Listed right next to the dish, all 14 under EU Regulation 1169/2011."],
        ["The seasonal menu is due", "Layout, proofreading, printer, a week of waiting.", "Add a category, enter the dishes, live the same evening."],
        ["The menus look worn", "Laminate them again. Or leave them.", "The menu is on the guest's phone. Nothing gets stained."],
      ],
    },
    screens: {
      title: "Same menu, every screen.",
      textA: "On a phone at the table, or on a laptop at home when someone wants to see what's on before they come. You keep the menu up to date once, and the layout adapts.",
      textB: "You choose the fonts and colours. From Plus, the menu can run at its own web address.",
    },
    steps: { title: "How to get there", guide: "Step-by-step guide" },
    service: {
      eyebrow: "No time to type it all in?",
      title: "We'll build your menu. For free.",
      text: "Send us the menu you have now and we'll turn it into a digital one. After that it's yours, and you can change prices and dishes yourself whenever you like.",
      points: [
        ["Send your menu", "A PDF or clear photos by email will do."],
        ["We enter everything", "Categories, dishes and prices, with colours and fonts to suit your restaurant. We add allergens based on the details you give us."],
        ["Check it and take over", "You get a link, sign in with Google, and the menu is in your account."],
      ],
      cta: "Get your menu built for free",
      note: "Setting it up costs you nothing, and it doesn't sign you up for a paid plan.",
      mailSubject: "Please build my menu (free setup)",
    },
    pricing: {
      eyebrow: "Plans",
      title: "The price list",
      freeNote: "to get started",
      freePrice: "€0",
      plusNote: "per month, cancel monthly",
      plusPrice: "€7.99",
      premiumNote: "in the works",
      premiumPrice: "soon",
      inheritsFree: "Everything in Free",
      inheritsPlus: "Everything in Plus",
      plusSuffix: "Also includes everything in Free.",
      premiumSuffix: "Also includes everything in Plus.",
      cta: "Start with Free",
      details: "Full plan details",
    },
    faq: { title: "Common questions", missingA: "Something missing? Write to" },
    note: {
      text: "There's no corporation and no hotline behind WhatIsOnMyMenu, just one person. If something doesn't work or you're missing a feature, your email comes straight to me.",
      signature: "Felix Mayer, founder",
      more: "More about the project",
    },
  },
};

function PriceLine({ name, note, price }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-[family-name:var(--font-menu)] text-2xl" style={{ color: INK }}>
        {name}
      </span>
      {note && <span className="text-sm italic text-stone-500 hidden sm:inline">{note}</span>}
      <span aria-hidden className="flex-1 border-b-2 border-dotted border-stone-400 translate-y-[-4px]" />
      <span className="font-[family-name:var(--font-menu)] text-2xl tabular-nums" style={{ color: INK }}>
        {price}
      </span>
    </div>
  );
}

// QR-Code als SVG-Pfad, serverseitig und synchron erzeugt (kein Client-JS,
// kein dangerouslySetInnerHTML). Ein Pfad mit einem 1x1-Rechteck pro Modul.
function QrSvg({ value, label, className }) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" });
  const { size, data } = modules;
  const quiet = 2;
  let d = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y * size + x]) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }
  }
  const full = size + quiet * 2;
  return (
    <svg viewBox={`0 0 ${full} ${full}`} role="img" aria-label={label} className={className} shapeRendering="crispEdges">
      <rect width={full} height={full} fill="#fff" />
      <path d={d} fill={INK} />
    </svg>
  );
}

export default function HomePage({ locale }) {
  const t = getDictionary(locale);
  const c = COPY[locale] ?? COPY.en;
  const signupHref = localizedPath("/ErstelleRestaurantAccount/FreeTier", locale);
  const { starter, business, professional } = t.home.pricing;

  return (
    <div className={`${serif.variable} min-h-screen`} style={{ backgroundColor: PAPER, color: INK }}>
      {/* Kopfzeile: schlicht, nicht sticky */}
      <header className="border-b border-stone-300">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href={localizedPath("/", locale)} className="font-[family-name:var(--font-menu)] text-xl tracking-tight">
            WhatIsOnMyMenu
          </Link>
          <nav className="flex items-center gap-5 sm:gap-7 text-sm">
            <a href="#so-gehts" className="hidden sm:inline hover:underline underline-offset-4">
              {c.nav.steps}
            </a>
            <a href="#preise" className="hidden sm:inline hover:underline underline-offset-4">
              {c.nav.pricing}
            </a>
            <a href="#fragen" className="hidden sm:inline hover:underline underline-offset-4">
              {c.nav.faq}
            </a>
            {/* Nur die Teile des Woerterbuchs, die der Client wirklich braucht */}
            <HomeNavActions t={{ auth: t.auth, links: t.links, nav: { language: t.nav.language }, profileMenu: t.profileMenu }} locale={locale} loginLabel={c.nav.login} className="hover:underline underline-offset-4" />
          </nav>
        </div>
      </header>

      <main>
        {/* Einstieg */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-16 grid lg:grid-cols-[1.25fr_1fr] gap-12 lg:gap-6 items-end">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-stone-500 mb-6">{c.hero.eyebrow}</p>
            <h1 className="font-[family-name:var(--font-menu)] text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.4rem] font-normal">
              {c.hero.titleA} <br className="hidden sm:block" />
              <em style={{ color: WINE }}>{c.hero.titleB}</em>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-stone-700">{c.hero.text}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href={signupHref} className="inline-block px-6 py-3 text-[15px] font-medium text-white transition-colors hover:opacity-90" style={{ backgroundColor: INK }}>
                {c.hero.cta}
              </a>
              <a href={DEMO_MENU_URL} target="_blank" rel="noopener" className="text-[15px] underline underline-offset-4 decoration-stone-400 hover:decoration-current">
                {c.hero.demo}
              </a>
            </div>
            <p className="mt-6 text-sm text-stone-500">{c.hero.note}</p>
          </div>

          <figure className="relative justify-self-center lg:justify-self-end">
            <div aria-hidden className="absolute -inset-x-6 top-1 bottom-[-1.5rem]" />
            <Image src={SpeiseKarteHandyNeu} alt={t.home.hero.phoneAlt} priority sizes="(min-width: 1024px) 280px, 240px" className="relative w-60 lg:w-70 h-auto rounded-[1.75rem]" />
            <figcaption className="relative mt-8 text-xs text-stone-500 text-center">{c.hero.caption}</figcaption>
          </figure>
        </section>

        {/* QR-Code zum Ausprobieren: Tischaufsteller mit echtem Code auf die Demo-Karte */}
        <section className="border-t border-stone-300">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 grid md:grid-cols-[auto_1fr] gap-12 md:gap-16 items-center">
            <div className="justify-self-center bg-[#fbf8f2] p-2 shadow-sm -rotate-1">
              <div className="border border-stone-400 p-1">
                <div className="border border-stone-400 px-8 py-7 w-64 text-center">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-stone-500">{c.qr.cardRestaurant}</p>
                  <p className="mt-1 font-[family-name:var(--font-menu)] italic text-3xl">{c.qr.cardTitle}</p>
                  <div aria-hidden className="mx-auto mt-3 mb-5 w-10 border-t border-stone-400" />
                  <a href={DEMO_MENU_URL} target="_blank" rel="noopener" className="block">
                    <QrSvg value={DEMO_MENU_URL} label={c.qr.qrAlt} className="w-full h-auto" />
                  </a>
                  <p className="mt-5 font-[family-name:var(--font-menu)] text-xl" style={{ color: WINE }}>
                    {c.qr.cardTable}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">{c.qr.cardHint}</p>
                </div>
              </div>
            </div>
            <div className="max-w-xl">
              <p className="text-sm uppercase tracking-[0.18em] text-stone-500 mb-4">{c.qr.eyebrow}</p>
              <h2 className="font-[family-name:var(--font-menu)] text-3xl sm:text-4xl">{c.qr.title}</h2>
              <p className="mt-5 text-stone-700 leading-relaxed">{c.qr.text}</p>
              <ul className="mt-6 space-y-3">
                {c.qr.points.map((point) => (
                  <li key={point} className="flex gap-3 text-stone-700 leading-relaxed">
                    <span aria-hidden className="font-[family-name:var(--font-menu)]" style={{ color: WINE }}>
                      —
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <a href={DEMO_MENU_URL} target="_blank" rel="noopener" className="mt-7 inline-block text-[15px] underline underline-offset-4 decoration-stone-400 hover:decoration-current md:hidden">
                {c.qr.mobile}
              </a>
            </div>
          </div>
        </section>

        {/* Vorher / nachher */}
        <section className="border-y border-stone-300 bg-[#efe7d8]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <h2 className="font-[family-name:var(--font-menu)] text-3xl sm:text-4xl max-w-2xl">{c.beforeAfter.title}</h2>
            <div className="mt-10 hidden md:grid grid-cols-[1fr_1.2fr_1.2fr] gap-8 pb-3 text-xs uppercase tracking-[0.16em] text-stone-500 border-b border-stone-400">
              <span />
              <span>{c.beforeAfter.before}</span>
              <span>{c.beforeAfter.after}</span>
            </div>
            <dl>
              {c.beforeAfter.rows.map(([situation, before, after]) => (
                <div key={situation} className="grid md:grid-cols-[1fr_1.2fr_1.2fr] gap-2 md:gap-8 py-6 border-b border-stone-300 last:border-b-0">
                  <dt className="font-[family-name:var(--font-menu)] text-xl">{situation}</dt>
                  <dd className="text-stone-500">{before}</dd>
                  <dd className="text-stone-800">{after}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Laptop */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-[1fr_1.6fr] gap-10 items-center">
          <div className="lg:pr-6">
            <h2 className="font-[family-name:var(--font-menu)] text-3xl sm:text-4xl">{c.screens.title}</h2>
            <p className="mt-5 text-stone-700 leading-relaxed">{c.screens.textA}</p>
            <p className="mt-4 text-stone-700 leading-relaxed">{c.screens.textB}</p>
          </div>
          <Image src={SpeiseKarteLaptopNeu} alt={t.home.responsive.laptopAlt} sizes="(min-width: 1024px) 640px, 100vw" className="w-full h-auto drop-shadow-xl" />
        </section>

        {/* Schritte */}
        <section id="so-gehts" className="border-t border-stone-300">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-[family-name:var(--font-menu)] text-3xl sm:text-4xl">{c.steps.title}</h2>
              <a href={localizedPath("/WieFunktionierts", locale)} className="text-sm underline underline-offset-4 decoration-stone-400 hover:decoration-current">
                {c.steps.guide}
              </a>
            </div>
            <ol className="mt-10 grid md:grid-cols-3 gap-y-10 md:gap-x-12">
              {t.home.steps.items.map((step, i) => (
                <li key={step.title} className="border-t-2 pt-5" style={{ borderColor: INK }}>
                  <span className="font-[family-name:var(--font-menu)] italic text-4xl" style={{ color: WINE }}>
                    {i + 1}.
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-stone-700 leading-relaxed">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Karte bauen lassen: Anfrage per E-Mail, Uebergabe laeuft ueber den Uebernahme-Link (/beanspruchen) */}
        <section id="karte-bauen-lassen" className="border-t border-stone-300">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-2 gap-12 lg:gap-16">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-stone-500 mb-4">{c.service.eyebrow}</p>
              <h2 className="font-[family-name:var(--font-menu)] text-3xl sm:text-4xl">{c.service.title}</h2>
              <p className="mt-5 text-stone-700 leading-relaxed">{c.service.text}</p>
              <a href={`mailto:support@whatisonmymenu.com?subject=${encodeURIComponent(c.service.mailSubject)}`} className="mt-8 inline-block px-6 py-3 text-[15px] font-medium text-white transition-colors hover:opacity-90" style={{ backgroundColor: WINE }}>
                {c.service.cta}
              </a>
              <p className="mt-4 text-sm text-stone-500">{c.service.note}</p>
              <p className="mt-1 text-sm text-stone-500 select-all">support@whatisonmymenu.com</p>
            </div>
            <dl className="border-t border-stone-400">
              {c.service.points.map(([title, text]) => (
                <div key={title} className="border-b border-stone-300 py-5">
                  <dt className="font-[family-name:var(--font-menu)] text-xl">{title}</dt>
                  <dd className="mt-1 text-stone-700 leading-relaxed">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Preise als Speisekarte */}
        <section id="preise" className="px-5 sm:px-8 py-20 bg-[#efe7d8] border-y border-stone-300">
          <div className="max-w-2xl mx-auto bg-[#fbf8f2] p-2 shadow-sm">
            <div className="border border-stone-400 p-1">
              <div className="border border-stone-400 px-6 sm:px-12 py-12">
                <p className="text-center text-xs uppercase tracking-[0.3em] text-stone-500">{c.pricing.eyebrow}</p>
                <h2 className="mt-2 text-center font-[family-name:var(--font-menu)] italic text-4xl">{c.pricing.title}</h2>
                <div aria-hidden className="mx-auto mt-5 mb-10 w-16 border-t border-stone-400" />

                <div className="space-y-10">
                  <div>
                    <PriceLine name={starter.name} note={c.pricing.freeNote} price={c.pricing.freePrice} />
                    <p className="mt-2 text-sm italic text-stone-600 leading-relaxed">{starter.features.join(", ")}.</p>
                  </div>
                  <div>
                    <PriceLine name={business.name} note={c.pricing.plusNote} price={c.pricing.plusPrice} />
                    <p className="mt-2 text-sm italic text-stone-600 leading-relaxed">
                      {business.features.filter((f) => f !== c.pricing.inheritsFree).join(", ")}. {c.pricing.plusSuffix}
                    </p>
                  </div>
                  <div className="opacity-70">
                    <PriceLine name={professional.name} note={c.pricing.premiumNote} price={c.pricing.premiumPrice} />
                    <p className="mt-2 text-sm italic text-stone-600 leading-relaxed">
                      {professional.features.filter((f) => f !== c.pricing.inheritsPlus).join(", ")}. {c.pricing.premiumSuffix}
                    </p>
                  </div>
                </div>

                <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-[15px]">
                  <a href={signupHref} className="px-6 py-3 font-medium text-white hover:opacity-90" style={{ backgroundColor: INK }}>
                    {c.pricing.cta}
                  </a>
                  <a href={localizedPath("/pricing", locale)} className="underline underline-offset-4 decoration-stone-400 hover:decoration-current">
                    {c.pricing.details}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Fragen */}
        <section id="fragen" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-[1fr_2fr] gap-10">
          <div>
            <h2 className="font-[family-name:var(--font-menu)] text-3xl sm:text-4xl">{c.faq.title}</h2>
            <p className="mt-4 text-stone-600">
              {c.faq.missingA}{" "}
              <a href="mailto:support@whatisonmymenu.com" className="underline underline-offset-4">
                support@whatisonmymenu.com
              </a>
              .
            </p>
          </div>
          <div className="border-t border-stone-400">
            {t.home.faq.items.map((item) => (
              <details key={item.q} className="group border-b border-stone-300 py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden className="font-[family-name:var(--font-menu)] text-2xl leading-none text-stone-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-stone-700 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Persoenliche Notiz statt CTA-Banner */}
        <section className="border-t border-stone-300">
          <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20">
            <p className="font-[family-name:var(--font-menu)] text-2xl sm:text-3xl leading-snug">{c.note.text}</p>
            <p className="mt-6 text-stone-600">
              {c.note.signature} ·{" "}
              <a href={localizedPath("/UnserTeam", locale)} className="underline underline-offset-4">
                {c.note.more}
              </a>
            </p>
          </div>
        </section>
      </main>

      <Suspense fallback={null}>
        <FooterPart t={t.footer} locale={locale} />
      </Suspense>
    </div>
  );
}
