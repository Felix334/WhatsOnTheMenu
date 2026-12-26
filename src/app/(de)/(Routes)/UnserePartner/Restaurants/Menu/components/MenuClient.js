"use client";

import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { QRCodeSVG } from "qrcode.react";
import { useRouter } from "next/navigation";

import { Table, TableBody, TableHeader, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { bgColorClass, bgColorStyle } from "./colorPicker";
import { GOOGLE_FONTS_URL } from "@/app/(de)/(Routes)/dashboard/components/fontList";
import Link from "next/link";
import { ALLERGENS } from "@/lib/allergens";
import { AdditiveLegend, AdditiveMarks, DishTagBadges, VariantPriceList, dishPriceLabel } from "@/app/components/DishDetails";
import { MenuBackgroundImage } from "@/app/components/MenuBackgroundImage";
import { heroClass, heroStyle, navClass, navStyle } from "@/app/(de)/(Routes)/dashboard/components/menuStyle";
import guestDe from "@/i18n/guestMenu.de";
import guestEn from "@/i18n/guestMenu.en";
import { fmt, plural } from "@/i18n/format";
import { browserLocale, UI_LOCALE_ATTR } from "@/i18n/browserLocale";

// ─── Sprache der Gästeansicht ──────────────────────────────────────────────────
// Kommt aus dem Browser des Gastes (Deutsch, wenn der Browser Deutsch bevorzugt,
// sonst Englisch) — es sei denn, der Gast hat im Header umgestellt; diese Wahl
// liegt im localStorage und hat Vorrang. Bewusst erst nach dem Hydrieren — die Seite ist per ISR für
// alle gleich gecacht (deutsch), ein Accept-Language-Lesen auf dem Server würde
// sie dynamisch machen. Englische Gäste sehen deshalb kurz die deutsche Fassung.
const GUEST_TEXTS = { de: guestDe, en: guestEn };
const GuestLocaleContext = createContext({ locale: "de", t: guestDe, chooseLocale: () => {} });
const useGuestText = () => useContext(GuestLocaleContext);
const GUEST_LOCALE_KEY = "menuLocale";

function useGuestLocale() {
  const [locale, setLocale] = useState("de");

  useEffect(() => {
    let stored = null;
    try {
      stored = localStorage.getItem(GUEST_LOCALE_KEY);
    } catch {
      // localStorage gesperrt (z. B. privater Modus) — dann eben Browser-Sprache
    }
    setLocale(Object.hasOwn(GUEST_TEXTS, stored ?? "") ? stored : browserLocale());
  }, []);

  // <html lang> fuer Screenreader, das Attribut fuer den Cookie-Banner
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.setAttribute(UI_LOCALE_ATTR, locale);
  }, [locale]);

  // Beim Verlassen der Karte (Client-Navigation) wieder auf das deutsche Layout
  useEffect(
    () => () => {
      document.documentElement.lang = "de";
      document.documentElement.removeAttribute(UI_LOCALE_ATTR);
    },
    [],
  );

  const chooseLocale = useCallback((next) => {
    try {
      localStorage.setItem(GUEST_LOCALE_KEY, next);
    } catch {}
    setLocale(next);
  }, []);

  return [locale, chooseLocale];
}

const allergenName = (a, locale) => (locale === "de" ? a?.name : (a?.nameEn ?? a?.name));

// Warenkorb-Schlüssel: Gericht + gewählte Größe (eine Cola 0,3 l und eine
// Cola 0,5 l sind zwei Positionen)
const cartKey = (dishId, variantId) => `${dishId}|${variantId ?? ""}`;

// ─── Öffnungsstatus berechnen ──────────────────────────────────────────────────
const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function getOpenStatus(openingHours) {
  if (!openingHours) return { isOpen: false, todayHours: null };
  const now = new Date();
  const day = openingHours[DAY_KEYS[now.getDay()]];
  if (!day || day.closed) return { isOpen: false, todayHours: null };
  const [oh, om] = (day.open || "00:00").split(":").map(Number);
  const [ch, cm] = (day.close || "00:00").split(":").map(Number);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isOpen = nowMin >= oh * 60 + om && nowMin < ch * 60 + cm;
  return { isOpen, todayHours: { open: day.open, close: day.close } };
}

// ─── Social Icons ─────────────────────────────────────────────────────────────
const SOCIAL_ICONS = [
  { key: "instagram", label: "Instagram", icon: "📸" },
  { key: "facebook", label: "Facebook", icon: "📘" },
  { key: "tiktok", label: "TikTok", icon: "🎵" },
  { key: "twitter", label: "X", icon: "𝕏" },
  { key: "whatsapp", label: "WhatsApp", icon: "💬" },
  { key: "website", label: "Website", icon: "🌐" },
  { key: "google", label: null, icon: "⭐" }, // Label aus dem Wörterbuch (t.googleReview)
];

// ─── Hero-Banner ───────────────────────────────────────────────────────────────
const HeroSection = ({ restaurantData, menuFont, color }) => {
  const { t } = useGuestText();
  const { isOpen, todayHours } = getOpenStatus(restaurantData?.openingHours);
  if (process.env.NODE_ENV === "development") console.log("Zeige HeroColor:", color);

  return (
    <div className={`w-full ${heroClass(color)} text-white py-10 px-4 text-center`} style={heroStyle(color)}>
      <p className="text-amber-200 uppercase tracking-widest text-xs font-semibold mb-2">{t.hero.eyebrow}</p>
      <h1 style={{ fontFamily: menuFont || undefined, color: restaurantData?.menu?.[0]?.heroTextColor }} className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-wide drop-shadow wrap-break-words">
        {restaurantData?.name || "Restaurant"}
      </h1>
      {restaurantData?.description && (
        <p className="mt-3 text-white/80 text-base max-w-lg mx-auto" style={{ color: restaurantData.menu?.[0]?.heroTextColor }}>
          {restaurantData.description}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${isOpen ? "bg-green-500/80 text-white" : "bg-black/30 text-amber-200"}`}>
          <span className={`inline-block w-2 h-2 rounded-full ${isOpen ? "bg-white animate-pulse" : "bg-amber-400"}`} />
          {isOpen ? t.hero.openNow : t.hero.closed}
        </span>
        {todayHours && <span className="text-amber-100">{fmt(t.hours, todayHours)}</span>}
      </div>

      {/* Social Media Links */}
      {restaurantData?.socialLinks && Object.values(restaurantData.socialLinks).some(Boolean) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {SOCIAL_ICONS.filter(({ key }) => restaurantData.socialLinks[key]).map(({ key, label, icon }) => (
            <a key={key} href={restaurantData.socialLinks[key]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-all">
              <span>{icon}</span>
              <span>{label ?? t.googleReview}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const Header = ({ name, activePage, setActivePage, hasEvents, eventCount }) => {
  const router = useRouter();
  const { t, locale, chooseLocale } = useGuestText();

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 md:px-8 py-2 flex items-center h-12 gap-1">
        {/* Linke Seite: gleiche flex-1 wie rechts, damit die Tabs exakt zentriert bleiben */}
        <div className="flex-1 flex justify-start shrink-0">
          <Link href={{ pathname: "https://www.whatisonmymenu.com", query: { ...router.query } }} prefetch={false} className="inline-flex items-center gap-2 px-1.5 sm:px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-gray-900" aria-label={t.header.homeAria}>
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="hidden md:inline">{t.header.home}</span>
          </Link>
        </div>
        <nav className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 min-w-0 overflow-x-auto [scrollbar-width:none]">
          <button
            onClick={() => setActivePage("menu")}
            className={`shrink-0 px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200
              ${activePage === "menu" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            {t.header.menu}
          </button>
          <button
            onClick={() => setActivePage("info")}
            className={`shrink-0 px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200
              ${activePage === "info" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            {t.header.info}
          </button>

          <button
            onClick={() => setActivePage("events")}
            className={`shrink-0 flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200
                ${activePage === "events" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            {t.header.events}
            {hasEvents ? (
              <>
                <span className="inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold leading-none">{eventCount}</span>
              </>
            ) : (
              <></>
            )}
          </button>
        </nav>
        <div className="flex-1 flex justify-end shrink-0">
          <button type="button" onClick={() => chooseLocale(locale === "de" ? "en" : "de")} aria-label={t.languageSwitch.aria} className="px-1.5 sm:px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-gray-900">
            {t.languageSwitch.label}
          </button>
        </div>
      </div>
    </header>
  );
};
// ─── Öffnungszeiten-Anzeige ────────────────────────────────────────────────────
const WEEK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const OpeningHoursDisplay = ({ hours }) => {
  const { t } = useGuestText();
  if (!hours || Object.keys(hours).length === 0) return <span className="text-gray-400">–</span>;
  return (
    <div className="space-y-1 text-sm">
      {WEEK_DAYS.map((key) => {
        const day = hours[key];
        if (!day) return null;
        return (
          <div key={key} className="flex gap-3">
            <span className="w-28 text-gray-500 font-medium">{t.days[key]}</span>
            {day.closed ? (
              <span className="text-gray-400">{t.closedDay}</span>
            ) : (
              <span>{fmt(t.hours, { open: day.open, close: day.close })}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── Informationen Page ────────────────────────────────────────────────────────
const InfoPage = ({ restaurantData }) => {
  const { t } = useGuestText();
  const loc = restaurantData.locations?.[0];
  return (
    <div className="w-full max-w-3xl mx-auto py-10 px-4 space-y-6">
      <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
        {/* Adresse */}
        <div>
          <h2 className="text-2xl font-serif font-semibold mb-4 border-b pb-3">{t.info.title}</h2>
          <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
            {loc && (
              <>
                <div className="flex gap-3">
                  <span className="font-medium w-32 shrink-0 text-gray-500">{t.info.address}</span>
                  <span>
                    {loc.street} {loc.houseNumber}, {loc.postalCode} {loc.city}
                    {loc.country ? `, ${loc.country}` : ""}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Öffnungszeiten */}
        <div>
          <h3 className="text-lg font-semibold mb-3 border-b pb-2">{t.info.openingHours}</h3>
          <OpeningHoursDisplay hours={restaurantData?.openingHours} />
        </div>
      </div>
    </div>
  );
};

// ─── Aktionen & Events Page ─────────────────────────────────────────────────────
const EVENT_GROUP_ORDER = ["active", "today", "tomorrow", "thisWeek", "upcoming"];

const startOfDay = (value) => {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Errechnet Gruppierungs-Schlüssel und Anzeige-Label ("Heute", "Läuft noch 2 Tage", ...)
// für einen Kalendereintrag, relativ zu heute.
function getEventDateInfo(entry, t) {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const today = startOfDay(new Date());
  const start = startOfDay(entry.date);
  const end = entry.endDate ? startOfDay(entry.endDate) : start;
  const isMultiDay = !!entry.endDate;
  const isActive = isMultiDay && today >= start && today <= end;
  const daysUntil = Math.round((start - today) / DAY_MS);

  let label;
  let groupKey;
  if (isActive) {
    const daysLeft = Math.round((end - today) / DAY_MS);
    label = daysLeft <= 0 ? t.events.lastDay : plural(daysLeft, t.events.daysLeftOne, t.events.daysLeftOther);
    groupKey = "active";
  } else if (daysUntil <= 0) {
    label = isMultiDay ? t.events.startsToday : t.events.today;
    groupKey = "today";
  } else if (daysUntil === 1) {
    label = isMultiDay ? t.events.startsTomorrow : t.events.tomorrow;
    groupKey = "tomorrow";
  } else {
    const date = daysUntil < 7 ? start.toLocaleDateString(t.dateLocale, { weekday: "long" }) : start.toLocaleDateString(t.dateLocale, { day: "2-digit", month: "2-digit" });
    label = isMultiDay ? fmt(t.events.starts, { date }) : date;
    groupKey = daysUntil < 7 ? "thisWeek" : "upcoming";
  }

  return { isMultiDay, isActive, label, groupKey };
}

const CALENDAR_TYPE_STYLE = {
  promotion: { icon: "🏷️", ring: "border-amber-200", chip: "bg-amber-100 text-amber-800 border-amber-300", iconBg: "bg-linear-to-br from-amber-200 to-amber-100", wash: "from-amber-50/80", groupDot: "bg-amber-400" },
  event: { icon: "🎉", ring: "border-violet-200", chip: "bg-violet-100 text-violet-800 border-violet-300", iconBg: "bg-linear-to-br from-violet-200 to-violet-100", wash: "from-violet-50/80", groupDot: "bg-violet-400" },
  specialDish: { icon: "🍽️", ring: "border-emerald-200", chip: "bg-emerald-100 text-emerald-800 border-emerald-300", iconBg: "bg-linear-to-br from-emerald-200 to-emerald-100", wash: "from-emerald-50/80", groupDot: "bg-emerald-400" },
};

const EventDateRange = ({ entry }) => {
  const { t } = useGuestText();
  const dateOpts = { day: "2-digit", month: "2-digit", year: "numeric" };
  if (entry.endDate) return `${new Date(entry.date).toLocaleDateString(t.dateLocale, dateOpts)} – ${new Date(entry.endDate).toLocaleDateString(t.dateLocale, dateOpts)}`;
  const day = new Date(entry.date).toLocaleDateString(t.dateLocale, { weekday: "long", day: "2-digit", month: "2-digit" });
  return `${day} · ${entry.startTime && entry.endTime ? fmt(t.events.time, { start: entry.startTime, end: entry.endTime }) : t.events.allDay}`;
};

const EventCard = ({ entry, info }) => {
  const { t } = useGuestText();
  const style = CALENDAR_TYPE_STYLE[entry.type] ?? CALENDAR_TYPE_STYLE.event;
  return (
    <div className={`relative overflow-hidden flex flex-col sm:flex-row gap-5 bg-linear-to-br ${style.wash} to-white border ${style.ring} rounded-3xl p-6 sm:p-7 shadow-md hover:shadow-lg transition-shadow duration-300`}>
      <div className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ${style.iconBg} flex items-center justify-center text-3xl sm:text-4xl shadow-inner`}>{style.icon}</div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full border ${style.chip}`}>{t.events.types[entry.type] ?? t.events.types.event}</span>
          <span className="text-xs sm:text-sm font-semibold text-gray-500">{info.label}</span>
        </div>
        <p className="text-xl sm:text-2xl font-serif font-bold text-gray-900 leading-snug">{entry.eventName}</p>
        {entry.eventDescription && <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{entry.eventDescription}</p>}
        <p className="text-xs sm:text-sm text-gray-400 font-medium">
          <EventDateRange entry={entry} />
        </p>

        {entry.type === "specialDish" && entry.dish && (
          <div className="mt-3 flex items-center gap-4 bg-white/80 border border-emerald-100 rounded-2xl p-3 shadow-sm">
            {entry.dish.imageUrl && <Image src={entry.dish.imageUrl} alt={entry.dish.name} width={72} height={72} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0" />}
            <p className="min-w-0 flex-1 text-base font-semibold text-gray-900 truncate">{entry.dish.name}</p>
            {entry.dish.price != null && <span className="text-base font-mono font-bold text-emerald-700 shrink-0">{parseFloat(entry.dish.price).toFixed(2)}€</span>}
          </div>
        )}
      </div>
    </div>
  );
};

const EventsPage = ({ entries }) => {
  const { t } = useGuestText();
  const groups = {};
  for (const entry of entries) {
    const info = getEventDateInfo(entry, t);
    (groups[info.groupKey] ??= []).push({ entry, info });
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-14 px-4 space-y-12">
      <div className="text-center space-y-3">
        <p className="text-5xl">📅</p>
        <h2 className="text-4xl sm:text-5xl font-serif font-bold text-gray-900">{t.events.title}</h2>
        <p className="text-base text-gray-500">{t.events.subtitle}</p>
      </div>

      {entries.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-xl p-14 text-center text-gray-400">
          <p className="text-5xl mb-4">🍃</p>
          <p className="text-lg">{t.events.empty}</p>
        </div>
      ) : (
        EVENT_GROUP_ORDER.filter((key) => groups[key]?.length).map((key) => {
          const groupStyle = CALENDAR_TYPE_STYLE[groups[key][0].entry.type] ?? CALENDAR_TYPE_STYLE.event;
          return (
            <div key={key} className="space-y-4">
              <div className="flex items-center gap-3 px-1">
                <span className={`w-2.5 h-2.5 rounded-full ${groupStyle.groupDot}`} />
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500">{t.events.groups[key]}</h3>
                <span className="flex-1 h-px bg-gray-200" />
              </div>
              <div className="space-y-4">
                {groups[key].map(({ entry, info }) => (
                  <EventCard key={entry.id} entry={entry} info={info} />
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

// ─── Allergen-Legende ──────────────────────────────────────────────────────────
const AllergenLegend = ({ dishes }) => {
  const { t, locale } = useGuestText();
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 pb-10">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold border border-amber-300">A</span>
        {t.allergens.legend}
        <span className={`text-xs transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      {open && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-x-6 gap-y-2">
            {ALLERGENS.map((a) => (
              <div key={a.key} className="flex items-center gap-2 text-sm text-gray-700">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-300 shrink-0">{a.id}</span>
                {allergenName(a, locale)}
              </div>
            ))}
          </div>
          <AdditiveLegend dishes={dishes} locale={locale} className="text-sm text-gray-700 border-t border-amber-100 pt-3" />
        </div>
      )}
    </div>
  );
};

// ─── Allergen-Filter (Gäste) ───────────────────────────────────────────────────
const AllergenFilterBar = ({ excluded, onToggle, onClear }) => {
  const { t, locale } = useGuestText();
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border shadow-sm transition-all
          ${excluded.length > 0 ? "bg-yellow-400 border-yellow-400 text-gray-900" : "bg-white border-gray-200 text-gray-600 hover:border-yellow-300 hover:bg-yellow-50"}`}
      >
        <span>🥗</span>
        {t.allergens.filter}
        {excluded.length > 0 && <span className="font-semibold">{fmt(t.allergens.active, { n: excluded.length })}</span>}
        <span className={`text-xs transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <div className="mt-3 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-3">{t.allergens.filterHint}</p>
          <div className="flex flex-wrap gap-2">
            {ALLERGENS.map((a) => {
              const { key, id } = a;
              const active = excluded.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => onToggle(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                    ${active ? "bg-yellow-400 border-yellow-400 text-gray-900" : "bg-white border-gray-200 text-gray-600 hover:bg-yellow-50 hover:border-yellow-300"}`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold border shrink-0
                    ${active ? "bg-white/70 text-gray-900 border-gray-900/20" : "bg-amber-100 text-amber-800 border-amber-300"}`}
                  >
                    {id}
                  </span>
                  {fmt(t.allergens.without, { name: allergenName(a, locale) })}
                </button>
              );
            })}
          </div>
          {excluded.length > 0 && (
            <button onClick={onClear} className="mt-3 text-xs text-gray-400 hover:text-gray-600 underline transition-colors">
              {t.allergens.reset}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Allergen Badges ───────────────────────────────────────────────────────────
const AllergenBadges = ({ allergens }) => {
  const { locale } = useGuestText();
  if (!allergens || allergens.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {allergens.map((key) => {
        const a = ALLERGENS.find((x) => x.key === key);
        return (
          <span key={key} title={allergenName(a, locale) ?? key} className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-300">
            {a?.id ?? "?"}
          </span>
        );
      })}
    </div>
  );
};

// ─── Menu Section ──────────────────────────────────────────────────────────────
const RADIUS_CLASS = { none: "rounded-none", sm: "rounded-lg", md: "rounded-2xl", xl: "rounded-3xl" };
const DENSITY_TEXT = { compact: "text-sm", normal: "", airy: "text-lg" };
const DENSITY_ROW_DESKTOP = { compact: "py-2", normal: "py-4", airy: "py-6" };
const DENSITY_ROW_MOBILE = { compact: "py-2", normal: "py-3", airy: "py-5" };

const MenuSection = ({ id, title, menuItems, bgColor, fontColor, menuFont, headingFont, density = "normal", leaderDots = false, titleAlign, titleUppercase = false, cart = {}, addToCart, removeFromCart, orderMode = false, showAvailability = false, borderRadius, elevated, excludedAllergens = [], specialDishIds }) => {
  const { t, locale } = useGuestText();
  const [expandedIndex, setExpandedIndex] = useState(null);
  const fontStyle = menuFont ? { fontFamily: menuFont } : undefined;
  const colorStyle = fontColor ? { color: fontColor } : {};
  const headingStyle = headingFont || menuFont ? { fontFamily: headingFont || menuFont } : {};
  const rowPadDesktop = DENSITY_ROW_DESKTOP[density] ?? "py-4";
  const rowPadMobile = DENSITY_ROW_MOBILE[density] ?? "py-3";

  const visibleItems = excludedAllergens.length > 0 ? (menuItems ?? []).filter((item) => !item.allergens?.some((key) => excludedAllergens.includes(key))) : (menuItems ?? []);
  const hiddenCount = (menuItems?.length ?? 0) - visibleItems.length;

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  // `variant` gesetzt = Knöpfe für genau diese Größe
  const CartControls = ({ item, variant }) => {
    const key = cartKey(item.id, variant?.id);
    const qty = cart[key]?.quantity ?? 0;
    const label = variant ? `${item.name} (${variant.label})` : item.name;
    return (
      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
        {qty > 0 && (
          <>
            <button onClick={() => removeFromCart(key)} aria-label={fmt(t.dish.remove, { label })} className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm flex items-center justify-center transition-colors">
              −
            </button>
            <span className="w-5 text-center text-sm font-semibold">{qty}</span>
          </>
        )}
        <button onClick={() => addToCart(item, variant)} aria-label={fmt(t.dish.add, { label })} className="w-7 h-7 rounded-full bg-gray-900 hover:bg-gray-700 text-white font-bold text-sm flex items-center justify-center transition-colors">
          +
        </button>
      </div>
    );
  };

  // Größen unter dem Gericht — im Bestellmodus mit eigenen Warenkorb-Knöpfen
  const Variants = ({ item, unavailable }) => <VariantPriceList variants={item.variants} style={unavailable ? undefined : colorStyle} className={`max-w-sm ${unavailable ? "text-gray-400 line-through" : ""}`} renderAction={orderMode && !unavailable ? (v) => <CartControls item={item} variant={v} /> : undefined} />;
  const hasVariants = (item) => (item.variants?.length ?? 0) > 0;

  return (
    <div id={id} className={`${bgColorClass(bgColor)} ${RADIUS_CLASS[borderRadius] ?? "rounded-2xl"} ${elevated === false ? "border border-gray-200" : "shadow-xl"} ${DENSITY_TEXT[density] ?? ""} w-full py-6 sm:py-8 px-3 sm:px-6 md:px-10 transition-all scroll-mt-24`} style={bgColorStyle(bgColor)}>
      <div className="mb-8 pb-6">
        <h3 style={{ ...headingStyle, ...colorStyle, textAlign: titleAlign || "center" }} className={`text-2xl sm:text-3xl md:text-4xl font-semibold wrap-break-words ${titleUppercase ? "uppercase tracking-widest" : "tracking-wide"}`}>
          {title}
        </h3>
      </div>

      {/* Mobile: Card-Layout */}
      <div className="block sm:hidden space-y-3">
        {visibleItems.map((item, index) => {
          const unavailable = showAvailability && item.stock === "outOfStock";
          return (
            <React.Fragment key={item.id || index}>
              <div onClick={() => !unavailable && !orderMode && toggleExpand(index)} className={`flex justify-between items-start ${rowPadMobile} border-b transition-colors ${unavailable ? "opacity-50 cursor-not-allowed" : orderMode ? "" : "cursor-pointer hover:bg-yellow-50"}`}>
                <div className="flex-1 pr-2">
                  <div className="flex items-center gap-2">
                    <p style={unavailable ? fontStyle : { ...fontStyle, ...colorStyle }} className={unavailable ? "text-gray-400 line-through" : "text-gray-900"}>
                      {item.name}
                      <AdditiveMarks additives={item.additives} locale={locale} />
                    </p>
                    {unavailable && <span className="text-xs bg-red-100 text-red-600 font-medium px-2 py-0.5 rounded-full">{t.dish.unavailable}</span>}
                    {specialDishIds?.has(item.id) && <span className="text-xs bg-amber-100 text-amber-700 font-medium px-2 py-0.5 rounded-full whitespace-nowrap">{t.dish.special}</span>}
                    {leaderDots && !unavailable && <span aria-hidden className="flex-1 min-w-4 border-b border-dotted border-current opacity-40" style={colorStyle} />}
                  </div>
                  {item.description && (
                    <p style={unavailable ? undefined : colorStyle} className="text-sm text-gray-500 leading-relaxed mt-1">
                      {item.description}
                    </p>
                  )}
                  <DishTagBadges tags={item.tags} spiceLevel={item.spiceLevel} locale={locale} />
                  <AllergenBadges allergens={item.allergens} />
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <div className="flex items-center gap-2">
                    <span style={unavailable ? undefined : colorStyle} className={`font-mono whitespace-nowrap text-sm ${unavailable ? "text-gray-400 line-through" : ""}`}>
                      {dishPriceLabel(item, locale)}
                    </span>
                    {orderMode && !unavailable && !hasVariants(item) && <CartControls item={item} />}
                  </div>
                  <Variants item={item} unavailable={unavailable} />
                </div>
              </div>
              {expandedIndex === index && item.imageUrl && (
                <div className="pb-3">
                  <Image src={item.imageUrl} alt={item.name} width={900} height={600} className="w-full h-auto object-cover rounded-xl shadow-sm" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Desktop: Tabelle */}
      <div className="hidden sm:block rounded-xl border">
        <Table className="w-full table-auto">
          <TableHeader>
            <TableRow>
              <TableHead style={colorStyle} className="text-left font-semibold">
                {t.dish.colDishes}
              </TableHead>
              <TableHead style={colorStyle} className="text-right font-semibold min-w-28">
                {t.dish.colPrice}
              </TableHead>
              {orderMode && <TableHead className="w-32" />}
            </TableRow>
          </TableHeader>

          <TableBody>
            {visibleItems.map((item, index) => {
              const unavailable = showAvailability && item.stock === "outOfStock";
              return (
                <React.Fragment key={item.id || index}>
                  <TableRow onClick={() => !unavailable && !orderMode && toggleExpand(index)} className={`transition-all duration-200 border-b ${unavailable ? "opacity-50 cursor-not-allowed bg-gray-50" : orderMode ? "" : "cursor-pointer hover:bg-yellow-50"}`}>
                    <TableCell className={`align-top ${rowPadDesktop}`}>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span style={unavailable ? fontStyle : { ...fontStyle, ...colorStyle }} className={unavailable ? "text-gray-400 line-through" : "text-gray-900"}>
                            {item.name}
                            <AdditiveMarks additives={item.additives} locale={locale} />
                          </span>
                          {unavailable && <span className="text-xs bg-red-100 text-red-600 font-medium px-2 py-0.5 rounded-full whitespace-nowrap">{t.dish.unavailable}</span>}
                          {specialDishIds?.has(item.id) && <span className="text-xs bg-amber-100 text-amber-700 font-medium px-2 py-0.5 rounded-full whitespace-nowrap">{t.dish.special}</span>}
                          {leaderDots && !unavailable && <span aria-hidden className="flex-1 min-w-4 border-b border-dotted border-current opacity-40" style={colorStyle} />}
                        </div>
                        {item.description && (
                          <span style={unavailable ? undefined : colorStyle} className="text-sm text-gray-500 leading-relaxed">
                            {item.description}
                          </span>
                        )}
                        <DishTagBadges tags={item.tags} spiceLevel={item.spiceLevel} locale={locale} />
                        <AllergenBadges allergens={item.allergens} />
                      </div>
                    </TableCell>
                    <TableCell className={`text-right whitespace-nowrap align-middle ${rowPadDesktop} min-w-28`}>
                      <div style={unavailable ? undefined : colorStyle} className={`font-mono ${unavailable ? "text-gray-400 line-through" : ""}`}>
                        {dishPriceLabel(item, locale)}
                      </div>
                      <Variants item={item} unavailable={unavailable} />
                    </TableCell>
                    {orderMode && (
                      <TableCell className={`align-middle ${rowPadDesktop} w-32`}>
                        <div className="flex justify-end">{!unavailable && !hasVariants(item) && <CartControls item={item} />}</div>
                      </TableCell>
                    )}
                  </TableRow>

                  {expandedIndex === index && item.imageUrl && (
                    <TableRow className="bg-gray-50">
                      <TableCell colSpan={orderMode ? 3 : 2} className="p-5">
                        <div className="shadow-sm overflow-hidden">
                          <Image src={item.imageUrl} alt={item.name} width={900} height={600} className="w-full h-auto object-cover" />
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {hiddenCount > 0 && (
        <p className="mt-4 text-xs text-gray-400 text-center">
          {plural(hiddenCount, t.allergens.hiddenOne, t.allergens.hiddenOther)}
        </p>
      )}
    </div>
  );
};

// ─── Category Nav ──────────────────────────────────────────────────────────────
const CategoryNav = ({ categories, activeId, navColor }) => {
  const { t } = useGuestText();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setIsOpen(false);
  };

  return (
    <nav className={`sticky mt-1 sm:md-23 z-40 w-full border-b shadow-sm ${navClass(navColor)}`} style={navStyle(navColor)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <ul className="hidden sm:flex flex-wrap gap-2 py-3 items-center">
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => scrollTo(cat.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border
                  ${activeId === cat.id ? "bg-yellow-400 border-yellow-400 text-gray-900" : "bg-white border-gray-200 text-gray-600 hover:bg-yellow-50 hover:border-yellow-300"}`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>

        <div className="relative sm:hidden py-3" ref={dropdownRef}>
          <button onClick={() => setIsOpen((o) => !o)} className="w-full flex items-center justify-between px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700">
            <span>{categories.find((c) => c.id === activeId)?.name ?? t.chooseCategory}</span>
            <span className={`ml-2 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>▾</span>
          </button>

          {isOpen && (
            <ul className="absolute left-0 right-0 mt-1 max-h-72 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg z-50">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => scrollTo(cat.id)}
                    className={`w-full text-left px-4 py-3 text-sm border-b last:border-0 transition-colors
                      ${activeId === cat.id ? "bg-yellow-50 font-semibold text-yellow-700" : "text-gray-700 hover:bg-gray-50"}`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
};

// ─── Cart Bar ─────────────────────────────────────────────────────────────────
const CartBar = ({ cart, onOrder }) => {
  const { t } = useGuestText();
  const items = Object.values(cart);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  if (items.length === 0) return null;
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-xl px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
      <div className="text-sm text-gray-700">
        <span className="font-semibold">{plural(items.reduce((s, i) => s + i.quantity, 0), t.cart.itemsOne, t.cart.itemsOther)}</span>
        <span className="mx-2 text-gray-300">|</span>
        <span className="font-mono">{total.toFixed(2)} €</span>
      </div>
      <button onClick={onOrder} className="bg-gray-900 text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-gray-700 transition-colors">
        {t.cart.order}
      </button>
    </div>
  );
};

// ─── Order Modal ───────────────────────────────────────────────────────────────
const OrderModal = ({ cart, tableNumber, restaurantId, onSuccess, onClose }) => {
  const { t } = useGuestText();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const items = Object.values(cart);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          tableNumber,
          items: items.map((i) => ({ dishId: i.dishId, variantId: i.variantId ?? null, quantity: i.quantity })),
          note: note || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) onSuccess(data.orderId);
      else alert(data.message || t.order.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <h2 className="text-lg font-semibold">{t.order.title}</h2>
        <p className="text-sm text-gray-500">{t.order.table} {tableNumber}</p>

        <ul className="space-y-1 text-sm border rounded-xl p-3 bg-gray-50">
          {items.map((i) => (
            <li key={i.key ?? i.dishId} className="flex justify-between">
              <span>
                {i.quantity}× {i.name}
              </span>
              <span className="font-mono text-gray-600">{(i.price * i.quantity).toFixed(2)} €</span>
            </li>
          ))}
          <li className="flex justify-between font-semibold pt-2 border-t mt-2">
            <span>{t.order.total}</span>
            <span className="font-mono">{total.toFixed(2)} €</span>
          </li>
        </ul>

        <div>
          <label className="text-sm font-medium text-gray-700">{t.order.note}</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={t.order.notePlaceholder} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-gray-400" />
        </div>

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 border border-gray-200 rounded-xl py-2 text-sm font-medium hover:bg-gray-50 transition-colors">
            {t.order.cancel}
          </button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-gray-900 text-white rounded-xl py-2 text-sm font-semibold hover:bg-gray-700 transition-colors disabled:opacity-50">
            {loading ? t.order.sending : t.order.submit}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── QR Modal ─────────────────────────────────────────────────────────────────
const QRModal = ({ orderId, tableNumber, googleReviewUrl, onClose }) => {
  const { t } = useGuestText();
  const url = typeof window !== "undefined" ? `${window.location.origin}/orders/${orderId}` : `/orders/${orderId}`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl text-center">
        <h2 className="text-lg font-semibold">{t.qr.title}</h2>
        <p className="text-sm text-gray-500">{fmt(t.qr.hint, { n: tableNumber })}</p>
        <div className="flex justify-center p-4 bg-gray-50 rounded-xl">
          <QRCodeSVG value={url} size={180} />
        </div>
        <p className="text-xs text-gray-400">{t.qr.scanHint}</p>
        {googleReviewUrl && (
          <a href={googleReviewUrl} target="_blank" rel="noopener noreferrer" className="block w-full bg-yellow-50 border border-yellow-300 hover:bg-yellow-100 text-gray-900 rounded-xl py-2 text-sm font-semibold transition-colors">
            {t.qr.review}
          </a>
        )}
        <button onClick={onClose} className="w-full bg-gray-900 text-white rounded-xl py-2 text-sm font-semibold hover:bg-gray-700 transition-colors">
          {t.qr.close}
        </button>
      </div>
    </div>
  );
};

// Erst beim Anklicken laden — die wenigsten Gäste brauchen den Dialog
const ReportContentDialog = dynamic(() => import("./ReportContentDialog"), { ssr: false });

// ─── Footer / Attribution ─────────────────────────────────────────────────────
// Erscheint auf jeder öffentlichen Speisekarte. Bewusst ein echter, crawlbarer
// <a> ohne rel="nofollow": Wenn Restaurants ihre Karten-URL von der eigenen
// Website / Google Business / Social verlinken, wird das hier zum Backlink auf
// die Marketing-Domain. Absolute URL (kein "/"), damit der Link auch auf
// Kunden-Subdomains (restaurantname.whatisonmymenu.com) aufs Hauptportal zeigt.
const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.whatisonmymenu.com";

const MenuFooter = ({ orderMode, restaurantId }) => {
  const { t } = useGuestText();
  const [reportOpen, setReportOpen] = useState(false);
  return (
    <footer className={`mt-auto w-full border-t border-black/5 bg-white/70 backdrop-blur-sm ${orderMode ? "mb-20" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col items-center gap-1.5 text-center">
        <a href={SITE_URL} rel="noopener" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          {t.footer.credit} <span className="font-semibold">WhatsOnTheMenu</span>
        </a>
        <a href={`${SITE_URL}${t.pricingPath}`} rel="noopener" className="text-xs text-gray-400 underline hover:text-gray-600 transition-colors">
          {t.footer.cta}
        </a>
        {/* Meldeweg nach Art. 16 DSA — muss auf jeder Karte erreichbar bleiben */}
        <button type="button" onClick={() => setReportOpen(true)} className="mt-1 text-xs text-gray-500 underline hover:text-gray-700 transition-colors cursor-pointer">
          {t.footer.report}
        </button>
      </div>
      {reportOpen && <ReportContentDialog restaurantId={restaurantId} t={t.report} open onOpenChange={setReportOpen} />}
    </footer>
  );
};

// ─── Main Content ──────────────────────────────────────────────────────────────
// Daten kommen als Prop von der Server-Seite (ISR) — hier kein Fetch mehr
const MenuClient = ({ serverData }) => {
  const [locale, chooseLocale] = useGuestLocale();
  const t = GUEST_TEXTS[locale];
  const [activeId, setActiveId] = useState(null);
  const [activePage, setActivePage] = useState("menu");

  // tableNumber bewusst NICHT per useSearchParams(): das liesse das ISR-
  // Prerendering auf den Suspense-Fallback zurueckfallen, und das gecachte HTML
  // enthielte nur "Loading..." statt der Speisekarte (schlecht fuer SEO und LCP).
  // Erst nach dem Hydrieren aus der URL lesen — das HTML bleibt fuer alle
  // Besucher identisch, der Server merkt davon nichts.
  const [tableNumber, setTableNumber] = useState(null);
  useEffect(() => {
    setTableNumber(new URLSearchParams(window.location.search).get("tableNumber"));
  }, []);
  // Bestellmodus nur für Professional-Restaurants — gleiche Regel wie serverseitig
  // in getStaffAccess (api/orders/create), sonst zeigt die UI Buttons, die beim
  // Abschicken ohnehin mit 401 abgelehnt würden.
  const orderMode = !!tableNumber && serverData?.ownerSubscription === "Professional";
  const [cart, setCart] = useState({});
  const [excludedAllergens, setExcludedAllergens] = useState([]);

  const toggleAllergen = useCallback((name) => {
    setExcludedAllergens((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }, []);
  const [orderStep, setOrderStep] = useState(null); // null | "confirm" | "qr"
  const [orderId, setOrderId] = useState(null);

  // Name und Preis hier nur für die Anzeige im Warenkorb — der Server
  // übernimmt beides ausschließlich aus der DB (api/orders/create).
  const addToCart = useCallback((dish, variant) => {
    const key = cartKey(dish.id, variant?.id);
    setCart((prev) => {
      const existing = prev[key];
      return {
        ...prev,
        [key]: {
          key,
          dishId: dish.id,
          variantId: variant?.id ?? null,
          name: variant ? `${dish.name} (${variant.label})` : dish.name,
          price: parseFloat(variant ? variant.price : dish.price),
          quantity: (existing?.quantity ?? 0) + 1,
        },
      };
    });
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => {
      const existing = prev[key];
      if (!existing || existing.quantity <= 1) {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: { ...existing, quantity: existing.quantity - 1 } };
    });
  }, []);

  const name = serverData?.name || "Unbenanntes Restaurant";
  const menuEntry = serverData?.menu?.[0];
  const bgColor = menuEntry?.bgColor;
  const menuFont = menuEntry?.font || null;
  const headingFont = menuEntry?.headingFont || null;
  const density = menuEntry?.density || "normal";
  const heroColor = menuEntry?.heroColor;
  const categoryGroups = menuEntry?.categoryGroup ?? [];
  const showAvailability = ["Professional", "Business"].includes(serverData?.ownerSubscription);
  const calendarEntries = showAvailability ? (serverData?.calendar ?? []) : [];
  const specialDishIds = new Set(calendarEntries.filter((e) => e.type === "specialDish" && e.dishId).map((e) => e.dishId));

  const restaurantId = serverData?.id;

  return (
    <GuestLocaleContext.Provider value={{ locale, t, chooseLocale }}>
    <div className={`min-h-screen flex flex-col isolate text-gray-900 font-sans ${bgColor ? bgColorClass(bgColor) : "bg-amber-50"}`} style={{ ...bgColorStyle(bgColor), fontFamily: menuFont || undefined }}>
      <MenuBackgroundImage url={menuEntry?.bgImageUrl} />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {menuFont && <link href={GOOGLE_FONTS_URL} rel="stylesheet" />}
      <Header name={name} activePage={activePage} setActivePage={setActivePage} hasEvents={calendarEntries.length > 0} eventCount={calendarEntries.length} />
      <HeroSection restaurantData={serverData} menuFont={menuFont} color={heroColor} />
      {activePage === "menu" && categoryGroups.length > 0 && <CategoryNav categories={categoryGroups.flatMap((g) => g.categories ?? [])} activeId={activeId} navColor={menuEntry?.navColor} />}

      {activePage === "info" ? (
        <InfoPage restaurantData={serverData} />
      ) : activePage === "events" ? (
        <EventsPage entries={calendarEntries} />
      ) : (
        <>
          <main className={`w-full max-w-7xl mx-auto px-2 sm:px-4 py-6 sm:py-8 ${orderMode ? "pb-28" : ""}`}>
            {orderMode && (
              <div className="mb-6 flex items-center gap-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-xl px-4 py-2 w-fit shadow-sm">
                <span>🪑</span>
                <span>
                  {t.order.table} <strong className="text-gray-900">{tableNumber}</strong> · {t.order.chooseDishes}
                </span>
              </div>
            )}
            <AllergenFilterBar excluded={excludedAllergens} onToggle={toggleAllergen} onClear={() => setExcludedAllergens([])} />
            {categoryGroups.length > 0 ? (
              <div className="space-y-8 sm:space-y-12">
                {categoryGroups.map((group) => (
                  <div key={group.id} className={`${RADIUS_CLASS[group.borderRadius] ?? "rounded-2xl"} shadow-sm p-3 sm:p-6 border border-amber-100 ${bgColorClass(group.color) || "bg-white"}`} style={bgColorStyle(group.color)}>
                    <h2 style={{ ...(headingFont || menuFont ? { fontFamily: headingFont || menuFont } : {}), ...(group.fontColor ? { color: group.fontColor } : {}), textAlign: group.titleAlign ?? "left" }} className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 pb-2 wrap-break-words">
                      {group.name}
                    </h2>
                    <div className="space-y-8">
                      {group.categories?.map((category) => (
                        <MenuSection key={category.id} id={category.id} title={category.name} menuItems={category.dishes} bgColor={category.bgColor} fontColor={category.fontColor} menuFont={menuFont} headingFont={headingFont} density={density} leaderDots={category.leaderDots} titleAlign={category.titleAlign} titleUppercase={category.titleUppercase} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} orderMode={orderMode} showAvailability={showAvailability} borderRadius={category.borderRadius} elevated={category.elevated} excludedAllergens={excludedAllergens} specialDishIds={specialDishIds} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-10">{t.noCategories}</div>
            )}
          </main>
          <AllergenLegend dishes={categoryGroups.flatMap((g) => (g.categories ?? []).flatMap((c) => c.dishes ?? []))} />
        </>
      )}

      <MenuFooter restaurantId={serverData?.id} orderMode={orderMode} />

      {orderMode && <CartBar cart={cart} onOrder={() => setOrderStep("confirm")} />}

      {orderStep === "confirm" && (
        <OrderModal
          cart={cart}
          tableNumber={tableNumber}
          restaurantId={restaurantId}
          onSuccess={(id) => {
            setOrderId(id);
            setOrderStep("qr");
            setCart({});
          }}
          onClose={() => setOrderStep(null)}
        />
      )}

      {orderStep === "qr" && <QRModal orderId={orderId} tableNumber={tableNumber} googleReviewUrl={serverData?.socialLinks?.google} onClose={() => setOrderStep(null)} />}
    </div>
    </GuestLocaleContext.Provider>
  );
};

export default MenuClient;
