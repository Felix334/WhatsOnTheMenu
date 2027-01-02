// Deutsche Texte der oeffentlichen Seiten.
//
// Struktur bewusst flach nach Seite/Abschnitt — damit beim Uebersetzen
// sofort sichtbar ist, welcher Block in en.js noch fehlt.

// Leistungen je Tarif — EINE Liste für Startseite, /pricing und Tarif-Wähler.
// Abgeglichen mit den serverseitigen Prüfungen (Stand 2026-11-12):
// menuLimits.js, calendarLimits.js, staffAuth.js, inventoryAuth.js,
// schemas/colorPresets.js, schemas/subdomain.js, applyTheme, bulkPrice.
// Nur eintragen, was der Server für den Tarif wirklich freigibt.
const PLAN_FEATURES = {
  free: ["Bis zu 10 Kategorien", "Bis zu 80 Gerichte", "QR-Code & QR-Designer", "Allergene-Kennzeichnung", "Farb-Presets & alle Schriftarten"],
  plus: ["Bis zu 25 Kategorien", "Bis zu 150 Gerichte", "Alles aus Free", "Eigene Subdomain", "Freie Farbwahl & Design-Vorlagen", "Event-Kalender (30 Einträge, 30 Tage im Voraus)", "Preise gesammelt anpassen", "Druckversion der Karte"],
  premium: ["Bis zu 50 Kategorien", "Bis zu 300 Gerichte", "Alles aus Plus", "Event-Kalender (100 Einträge, 1 Jahr im Voraus)", "Personalverwaltung mit Rollen", "Bestellsystem für Tische", "Verfügbarkeit von Gerichten (ausverkauft)", "Inventar & Lieferanten", "Freie Farbwahl auch im Kopfbereich"],
};

import dashboard from "./dashboard.de";

const de = {
  dashboard,

  meta: {
    home: {
      title: "Online Speisekarte erstellen | QR Menü Generator",
      // Max. ~155 Zeichen — laengere Texte schneiden Google/Bing ab, Bing meldet sie als Fehler.
      description: "Erstelle kostenlos eine digitale Speisekarte für dein Restaurant – mit QR-Code, Event-Kalender und Allergenangaben. Direkt im Browser, ohne App.",
      ogTitle: "Online Speisekarte erstellen",
      ogDescription: "Erstelle digitale Speisekarten und Eventkalender für dein Restaurant.",
    },
    pricing: {
      title: "Preise & Tarife",
      description: "Alle Tarife im Überblick: kostenlose Standardversion, Plus für 7,99 €/Monat. Digitale Speisekarten per QR-Code, monatlich kündbar.",
    },
    howItWorks: {
      title: "Wie funktioniert's? – Digitale Speisekarte in Minuten",
      description: "In wenigen Schritten zur digitalen Speisekarte: Konto anlegen, Gerichte eintragen, QR-Code drucken. Ohne Software-Installation.",
    },
    team: {
      title: "Unser Team",
      description: "Hinter WhatIsOnMyMenu steht Gründer Felix Mayer – kein Konzern, keine Hotline. Fragen zu Tarifen oder Ihrer digitalen Speisekarte landen direkt bei ihm.",
    },
    imprint: {
      title: "Impressum",
      description: "Impressum und Anbieterkennzeichnung gemäß § 5 DDG von WhatIsOnMyMenu.com – der Plattform für digitale Speisekarten per QR-Code.",
    },
  },

  banner: {
    message: "Diese Seite gibt es auch auf Deutsch.",
    action: "Auf Deutsch ansehen",
    dismiss: "Hinweis schließen",
  },

  // Beschriftungen der geteilten Link-Komponenten (renderDynamicLinks.js).
  links: {
    alreadyActive: "Bereits aktiv",
    subscribe: "Abo abschließen",
    howItWorks: "Wie Funktionierts",
    adminConsole: "Admin Konsole",
    checkNow: "Jetzt prüfen",
    bookDemo: "Demo buchen",
    registerFree: "Kostenlos registrieren",
    home: "Home",
    profile: "Profil",
    logout: "Logout",
  },

  auth: {
    accountNotLinked: "Diese E-Mail ist bereits mit einer anderen Anmeldemethode verknüpft.",
    signInFailed: "Anmeldung abgebrochen oder fehlgeschlagen. Bitte versuche es erneut.",
    // Login-Fenster (Anmelden.js)
    welcomeBack: "Willkommen zurück",
    loginHint: "Melde dich mit deinem Google-Konto an, um fortzufahren.",
    googleButton: "Mit Google anmelden",
    googleRedirect: "Weiterleitung zu Google…",
    googleFailed: "Google Login fehlgeschlagen. Bitte versuche es erneut.",
    cancel: "Abbrechen",
  },

  // Profil-Menue oben rechts (Profile.js)
  profileMenu: {
    open: "Profilmenü öffnen",
    avatarAlt: "Profilbild",
    account: "Mein Konto",
    dashboard: "Profil",
    partnerProgram: "Unser Partnerprogramm",
    settings: "Einstellungen",
    staffArea: "Personalbereich",
    logout: "Abmelden",
    roles: { Admin: "Admin", Owner: "Restaurant-Besitzer", Staff: "Angestellter" },
  },

  // Kontoseite (/de/Konto, components/AccountPage.js).
  account: {
    metaTitle: "Mein Konto",
    loading: "Lädt…",
    signInFirst: "Bitte melde dich an.",
    avatarAlt: "Profilbild",
    detailsTitle: "Konto-Daten",
    name: "Name",
    email: "E-Mail",
    role: "Rolle",
    subscription: "Abo",
    subscriptionStatus: "Abo-Status",
    restaurant: "Restaurant",
    memberSince: "Mitglied seit",
    roles: {
      Admin: "Administrator",
      Owner: "Restaurant-Besitzer",
      Staff: "Mitarbeiter",
      Manager: "Manager",
      Executive: "Executive",
      User: "Nutzer",
    },
    // Stripe-Abo-Status; unbekannte Werte werden unveraendert angezeigt.
    subscriptionStatuses: {
      active: "Aktiv",
      trialing: "Testphase",
      past_due: "Zahlung überfällig",
      canceled: "Gekündigt",
      unpaid: "Unbezahlt",
      incomplete: "Unvollständig",
    },
    deleteTitle: "Account löschen",
    deleteHintOwner: "Beim Löschen deines Accounts wird auch dein Restaurant mit allen Daten entfernt und ein laufendes Abonnement gekündigt.",
    deleteHint: "Hier kannst du deinen Account unwiderruflich löschen.",
    deleteButton: "Account löschen",
    deleting: "Wird gelöscht…",
    confirmTitle: "Account wirklich löschen?",
    confirmWithRestaurant: "Dein Account UND dein Restaurant (inkl. Menü, Gerichte, Bestellungen und Mitarbeiter) werden unwiderruflich gelöscht. Ein aktives Abonnement wird automatisch gekündigt. Diese Aktion kann nicht rückgängig gemacht werden.",
    confirmWithoutRestaurant: "Dein Account wird unwiderruflich gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.",
    confirmButton: "Endgültig löschen",
    deleteSuccess: "Account erfolgreich gelöscht.",
    deleteError: "Fehler beim Löschen des Accounts.",
  },

  nav: {
    features: "Features",
    howItWorks: "Wie funktioniert's",
    pricing: "Angebote",
    faq: "FAQ",
    login: "Anmelden",
    profile: "Profil",
    adminConsole: "Admin Konsole",
    openMenu: "Menü öffnen",
    language: "Sprache",
  },

  home: {
    hero: {
      titleBefore: "Digitale Speisekarten in ",
      titleHighlight: "wenigen Minuten",
      titleAfter: " erstellen – ganz ohne KI",
      subtitle: "Alle 14 EU-Allergene pro Gericht, ein Editor so einfach wie ein Formular und ein kostenloser Tarif für bis zu 80 Gerichte – Plus kostet nur 7,99 € im Monat. Ihre Gäste scannen den QR-Code und sehen sofort die aktuelle Karte.",
      ctaPrimary: "Jetzt kostenlos starten",
      ctaSecondary: "Anmelden",
      ctaDemo: "Beispiel-Speisekarte ansehen",
      bullet1: "Kostenlos bis 80 Gerichte – ohne Kreditkarte",
      bullet2: "Allergene nach EU-Verordnung 1169/2011",
      phoneAlt: "Digitale Speisekarte auf dem Smartphone",
    },
    responsive: {
      title: "Passt sich einfach Ihren Geräten an",
      subtitle: "Optimiert für Smartphone, Tablet und Desktop – ohne Kompromisse im Design.",
      laptopAlt: "Speisekarte Laptop",
      phoneAlt: "Speisekarte Handy",
    },
    features: {
      title: "Alles, was Sie brauchen",
      subtitle: "Von der Erstellung bis zur Veröffentlichung – alle Tools für professionelle digitale Speisekarten.",
      items: [
        {
          icon: "🎨",
          title: "Einfach gehaltene Editoren",
          description: "Mit unserem intuitiven Editor können Sie Speisekarten ohne technische Kenntnisse erstellen, bearbeiten und aktualisieren.",
        },
        {
          icon: "📱",
          title: "QR-Code Integration",
          description: "Automatische Generierung eines QR-Codes für Ihre digitale Speisekarte. Gäste scannen einfach den Code und sehen sofort Ihr Menü.",
        },
        {
          icon: "🌍",
          title: "Premium Features",
          description: "Erweiterte Funktionen für ein moderneres und interaktiveres Erlebnis für Ihre Gäste.",
        },
        {
          icon: "⚡",
          title: "Verfügbarkeits-Updates",
          description: "Zeigen Sie Ihren Gästen, ob ein Gericht verfügbar ist – kein unnötiges Nachfragen mehr.",
        },
        {
          icon: "📊",
          title: "Management-System",
          description: "Verteilen Sie Aufgaben auf Ihr Team – jeder Mitarbeiter bekommt genau die Rechte, die er braucht.",
        },
        {
          icon: "🎯",
          title: "Anpassbare Designs",
          description: "Professionelle Design-Vorlagen, die perfekt zu Ihrem Restaurant-Branding passen.",
        },
      ],
    },
    steps: {
      title: "In drei Schritten zur digitalen Speisekarte",
      subtitle: "Kein Software-Download, keine Einrichtung durch Techniker — alles läuft im Browser.",
      items: [
        { title: "Kostenloses Konto anlegen", description: "Restaurant-Name und Adresse eintragen, mit Google anmelden — fertig. Keine Kreditkarte nötig." },
        { title: "Gerichte eintragen", description: "Kategorien anlegen, Gerichte mit Preis, Beschreibung und Allergenen hinzufügen. Änderungen sind jederzeit möglich." },
        { title: "QR-Code drucken", description: "Ihr QR-Code wird automatisch erstellt. Ausdrucken, auf den Tisch stellen — Ihre Gäste scannen und sehen sofort die Karte." },
      ],
      more: "Ausführliche Anleitung ansehen",
    },
    benefits: {
      title: "Warum eine digitale Speisekarte?",
      subtitle: "Was sich im Alltag gegenüber der gedruckten Karte ändert.",
      items: [
        { icon: "💶", title: "Preise ändern ohne Neudruck", description: "Neuer Preis, neues Gericht, Tippfehler? In wenigen Klicks geändert — statt jedes Mal neue Karten drucken zu lassen." },
        { icon: "🥜", title: "Allergene sauber gekennzeichnet", description: "Alle 14 Hauptallergene nach EU-Verordnung 1169/2011 pro Gericht auswählbar. Ihre Gäste sehen sie direkt in der Karte." },
        { icon: "📲", title: "Keine App für Ihre Gäste", description: "Die Handykamera genügt: QR-Code scannen, die Karte öffnet sich im Browser. Nichts installieren, kein Konto." },
        { icon: "🧼", title: "Immer sauber, immer aktuell", description: "Keine abgegriffenen oder fleckigen Karten mehr — und keine veralteten Exemplare, die noch irgendwo herumliegen." },
      ],
    },
    faq: {
      title: "Häufige Fragen",
      subtitle: "Kurz beantwortet — bei weiteren Fragen schreiben Sie uns an support@whatisonmymenu.com.",
      items: [
        { q: "Was kostet WhatIsOnMyMenu?", a: "Der Free-Tarif ist kostenlos. Das Plus-Abo kostet 7,99 € im Monat und ist monatlich kündbar." },
        { q: "Brauchen meine Gäste eine App?", a: "Nein. Ihre Gäste scannen den QR-Code mit der normalen Handykamera, die Speisekarte öffnet sich direkt im Browser." },
        { q: "Brauche ich technische Kenntnisse?", a: "Nein. Gerichte, Preise und Kategorien tragen Sie in einfache Formulare ein — so wie Sie es von jeder Website kennen." },
        { q: "Kann ich Allergene angeben?", a: "Ja. Für jedes Gericht können Sie die 14 Hauptallergene nach EU-Verordnung 1169/2011 auswählen. Sie erscheinen in der Speisekarte bei dem jeweiligen Gericht." },
        { q: "Wie schnell sind Änderungen sichtbar?", a: "Kurz nach dem Speichern. Der QR-Code bleibt dabei immer derselbe — Sie müssen nichts neu drucken." },
        { q: "Kann ich das Abo jederzeit kündigen?", a: "Ja, monatlich über Ihr Konto oder im Editor." },
        { q: "Gibt es weitere Funktionen?", a: "Ja, natürlich! Da hätten wir zum Beispiel den Eventkalender, die Management-Funktionen oder die Inventar-Funktion und noch so viel mehr." },
      ],
    },
    cta: {
      title: "Bereit für Ihre erste digitale Speisekarte?",
      subtitle: "Erstellen Sie noch heute Ihre eigene digitale Speisekarte – schnell, einfach und ohne Verpflichtungen",
      primary: "Kostenlos loslegen",
      secondary: "Preise ansehen",
    },
    pricing: {
      title: "Transparente Preise",
      subtitle: "Wählen Sie den Plan, der zu Ihrem Restaurant passt",
      perMonth: "/Monat",
      free: "Kostenlos",
      comingSoon: "Coming Soon",
      starter: {
        name: "Free",
        features: PLAN_FEATURES.free,
      },
      business: {
        name: "Plus",
        features: PLAN_FEATURES.plus,
      },
      professional: {
        name: "Premium",
        features: PLAN_FEATURES.premium,
      },
    },
  },

  // Tarifseite mit Checkout (components/PricingPlans.js).
  // "{plan}" wird durch den Anzeigenamen des Tarifs ersetzt (Plus / Premium).
  // Der Zustimmungstext ist die verbindliche Fassung — die englische in en.js
  // folgt ihm Satz fuer Satz. Bei Aenderungen beide nachziehen.
  pricingPage: {
    eyebrow: "Preise",
    title: "Wähle deinen Tarif",
    subtitle: "Starte kostenlos und wechsle jederzeit. Keine versteckten Kosten.",
    free: {
      eyebrow: "Kostenlos",
      description: "Perfekt zum Ausprobieren",
      price: "0 €",
    },
    professional: {
      badge: "⭐ Empfohlen",
      eyebrow: "Beliebteste Wahl",
      description: "Alle Funktionen für Ihren Betrieb",
    },
    business: {
      eyebrow: "Für wachsende Karten",
      description: "Mehr Kategorien, Gerichte und eigene Subdomain",
      price: "7,99 €",
    },
    alreadyActive: "Bereits aktiv",
    start: "Jetzt starten",
    activePlan: "Aktiver Plan ✓",
    comingSoon: "Bald verfügbar",
    redirecting: "Weiterleiten...",
    switchPlan: "Zu diesem Plan wechseln",
    subscribe: "Jetzt {plan} abonnieren",
    dialogTitle: "Restaurant-Details für {plan}",
    dialogDescription: "Nach Zahlung wird dein Restaurant automatisch erstellt.",
    countryHint: "Bestimmt die Umsatzsteuer auf Ihrer Rechnung.",
    cancel: "Abbrechen",
    processing: "Verarbeite...",
    pay: "Mit Stripe bezahlen",
    currentPlan: "Aktueller Tarif:",
    portalError: "Stripe-Portal konnte nicht geöffnet werden",
    noCheckoutUrl: "Keine Checkout-URL erhalten",
    checkoutFailed: "Checkout fehlgeschlagen",
    consent: {
      before: "Ich bestätige, dass ich als ",
      strong: "Unternehmer/Gewerbetreibender",
      after: " handle. Ich verlange ausdrücklich, dass die Leistung sofort beginnt, und nehme zur Kenntnis, dass ein etwaiges Widerrufsrecht mit vollständiger Vertragserfüllung erlischt. Es gelten die",
      terms: "AGB",
      and: "und die",
      withdrawal: "Widerrufsbelehrung",
      bindingNote: "",
    },
  },

  howItWorks: {
    hero: {
      badge: "So funktioniert's",
      titleLine1: "Ihre digitale Speisekarte –",
      titleLine2: "in wenigen Minuten startklar",
      subtitle: "Mit WhatIsOnMyMenu erstellen Sie eine digitale Speisekarte, die Ihre Gäste per QR-Code direkt am Tisch öffnen – ohne App, ohne Papier, jederzeit aktuell.",
      ctaPrimary: "Kostenlos starten",
      ctaSecondary: "Alle Tarife ansehen",
    },
    steps: {
      eyebrow: "Für Restaurants",
      title: "In 4 Schritten zur eigenen Karte",
      subtitle: "Vom Konto bis zum QR-Code auf dem Tisch – schneller, als Sie denken.",
      items: [
        { number: "1", icon: "👤", title: "Kostenlos anmelden", text: "Melden Sie sich in Sekunden mit Ihrem Google-Konto an – keine Kreditkarte nötig. Sie starten direkt im Free-Tarif." },
        { number: "2", icon: "🍽️", title: "Restaurant & Menü anlegen", text: "Tragen Sie die Eckdaten Ihres Restaurants ein und bauen Sie Ihre Speisekarte: Kategorien, Gerichte, Preise, Beschreibungen und Allergene." },
        { number: "3", icon: "🎨", title: "Design anpassen", text: "Wählen Sie Farben, Schriftarten und ein Hero-Design, das zu Ihrem Restaurant passt – Ihre digitale Karte sieht aus wie Ihre Marke." },
        { number: "4", icon: "📲", title: "QR-Code teilen", text: "Generieren Sie Ihren QR-Code, drucken Sie ihn und platzieren Sie ihn auf den Tischen. Gäste scannen ihn und Ihre Karte öffnet sich sofort." },
      ],
    },
    features: {
      eyebrow: "Funktionen",
      title: "Alles, was Ihre Speisekarte braucht",
      subtitle: "Von der Gestaltung über Allergene bis zur Team-Verwaltung – alles an einem Ort.",
      items: [
        { icon: "📋", title: "Digitale Speisekarte", text: "Strukturieren Sie Ihr Angebot in Gruppen, Kategorien und Gerichten – mit Preisen und Beschreibungen." },
        { icon: "🔳", title: "QR-Code Generator", text: "Jedes Restaurant bekommt einen eigenen QR-Code. Einmal drucken, immer aktuell – Änderungen sind sofort live." },
        { icon: "🎨", title: "Eigenes Design", text: "Hintergrundfarben, Schriftarten und Farbakzente pro Kategorie. Ab dem Plus-Tarif mit freier Farbwahl und fertigen Design-Vorlagen." },
        { icon: "⚠️", title: "Allergene & Zutaten", text: "Hinterlegen Sie Allergene pro Gericht. Ihre Gäste sehen auf einen Blick, was drin ist – rechtssicher und transparent." },
        { icon: "🟢", title: "Echtzeit-Verfügbarkeit", text: "Markieren Sie Gerichte mit einem Klick als „ausverkauft“. Gäste sehen sofort, was gerade verfügbar ist – im Premium-Tarif." },
        { icon: "⭐", title: "Google-Bewertungen", text: "Hinterlegen Sie Ihren Google-Bewertungslink – Gäste finden ihn direkt in der Speisekarte." },
        { icon: "👥", title: "Team-Verwaltung", text: "Laden Sie Mitarbeiter ein und legen Sie eigene Rollen mit einzeln wählbaren Rechten an, dauerhaft oder befristet – im Premium-Tarif." },
        { icon: "🧾", title: "Tisch-Bestellungen", text: "Nehmen Sie Bestellungen pro Tisch auf und verwalten Sie ihren Status von „offen“ über „bestätigt“ bis „erledigt“ – im Premium-Tarif." },
        { icon: "📍", title: "Mehrere Standorte", text: "Verwalten Sie Adressen, Öffnungszeiten und Reservierungs-Kontakt – auch für Restaurants mit mehreren Filialen." },
      ],
    },
    guests: {
      eyebrow: "Für Ihre Gäste",
      title: "Scannen, sehen, genießen",
      subtitle: "Ihre Gäste brauchen nur ihr Smartphone – keine App, kein Konto.",
      items: [
        { icon: "📷", title: "Einfach scannen", text: "QR-Code mit der Handykamera scannen – kein Download, keine App, kein Konto nötig." },
        { icon: "🔎", title: "Alles auf einen Blick", text: "Gerichte, Preise, Beschreibungen und Allergene – übersichtlich und auf jedem Smartphone optimiert." },
        { icon: "🥜", title: "Allergene sehen", text: "Mit einem Tippen erkennen, welche Allergene ein Gericht enthält – ideal für Gäste mit Unverträglichkeiten." },
        { icon: "🆕", title: "Immer aktuell", text: "Preisänderungen oder ausverkaufte Gerichte erscheinen sofort – nie wieder eine veraltete Karte." },
      ],
    },
    plans: {
      eyebrow: "Tarife",
      title: "Starten Sie kostenlos – wachsen Sie, wenn Sie bereit sind",
      subtitle: "Im Free-Tarif bauen Sie Ihre digitale Karte mit QR-Code völlig kostenlos. Mehr Kategorien, Gerichte und Funktionen schalten Sie jederzeit mit einem Upgrade frei.",
      cta: "Tarife vergleichen",
    },
    cta: {
      title: "Bereit für Ihre digitale Speisekarte?",
      subtitle: "Erstellen Sie Ihr Restaurant kostenlos und teilen Sie Ihre Karte noch heute per QR-Code mit Ihren Gästen.",
      button: "Jetzt kostenlos starten",
    },
  },

  tierChooser: {
    eyebrow: "Tarife",
    title: "Wähle deinen Tarif",
    subtitle: "Starte kostenlos und wechsle jederzeit. Keine versteckten Kosten.",
    recommended: "⭐ Empfohlen",
    activePlan: "Aktiver Plan",
    currentPlan: "Aktueller Tarif:",
    loading: "Lade...",
    signInFirst: "Bitte anmelden",
    perMonth: "/Monat",
    tiers: {
      free: {
        name: "Free",
        label: "Kostenlos",
        price: "€0",
        description: "Perfekt zum Ausprobieren",
        features: PLAN_FEATURES.free,
        cta: "Kostenlos starten",
      },
      professional: {
        name: "Premium",
        label: "Beliebteste Wahl",
        price: "",
        description: "Alle Funktionen für Ihren Betrieb",
        features: PLAN_FEATURES.premium,
        cta: "Premium abonnieren",
      },
      business: {
        name: "Plus",
        label: "Plus",
        price: "€7.99",
        description: "Mehr Platz für wachsende Karten",
        features: PLAN_FEATURES.plus,
        cta: "Plus abonnieren",
      },
    },
  },

  signup: {
    badge: "Free · €0/Monat",
    title: "Dein Restaurant registrieren",
    subtitle: "Fülle alle relevanten Informationen aus, damit wir dein Restaurant anzeigen können.",
    loading: "Seite wird geladen",
    signInFirst: "Bitte Anmelden",
    submit: "FreeTier registrieren",
    proUpgrade: "💳 Zu Premium upgraden (€14.99/Monat)",
    successAlert: "Restaurant erfolgreich registriert! \nHerzlichen Glückwunsch!",
    successInline: "Restaurant erfolgreich registriert!",
    saveError: "Fehler beim Speichern",
    alreadySubscribed: {
      title: "Du hast bereits ein Abo",
      text: "Du bist bereits registriert und hast ein gültiges Abo. Verwalte dein Restaurant im Profil.",
    },
    fields: {
      ownerName: "Name des Besitzers",
      restaurantName: "Restaurantname",
      email: "Email",
      postalCode: "Postleitzahl",
      city: "Stadt",
      street: "Straße",
      houseNumber: "Hausnummer",
      country: "Land",
      phone: "Telefonnummer",
      website: "Website",
      category: "Kategorie",
      description: "Beschreibung",
      categoryPlaceholder: "Bitte wählen",
      countryHint: "Bestimmt, unter welchem Land dein Restaurant geführt wird.",
      phoneHint: "Mit Ländervorwahl, z. B. +49…",
    },
    consent: {
      business: "Ich bestätige, dass ich als Unternehmer / Gewerbetreibender handle und diese Plattform ausschließlich im geschäftlichen Rahmen nutze.",
      businessStrong: "Unternehmer / Gewerbetreibender",
      withdrawalPrefix: "Nur für das Premium-Upgrade: Ich verlange ausdrücklich, dass die Leistung sofort beginnt, und nehme zur Kenntnis, dass ein etwaiges Widerrufsrecht mit vollständiger Vertragserfüllung erlischt. Es gelten die",
      terms: "AGB",
      and: "und die",
      withdrawal: "Widerrufsbelehrung",
      // Auf den deutschen Seiten leer — der Text IST hier das Original.
      bindingNote: "",
    },
    // Validierungsmeldungen — werden in das Zod-Schema gereicht.
    validation: {
      ownerName: "Ein Name ist erforderlich",
      restaurantName: "Ein Restaurantname ist erforderlich",
      email: "Ungültige Email",
      postalCode: "Postleitzahl erforderlich",
      city: "Stadt erforderlich",
      street: "Straße erforderlich",
      houseNumber: "Hausnummer erforderlich",
      country: "Land auswählen",
      phoneShort: "Die Telefonnummer ist zu kurz",
      phoneLong: "Die Telefonnummer ist zu lang",
      phoneInvalid: "Die Telefonnummer ist ungültig",
      website: "Die Website muss eine gültige URL sein",
      category: "Kategorie auswählen",
      description: "Maximal 2-3 Sätze (höchstens 300 Zeichen)",
    },
    // Hinweis unter dem gesperrten Absenden-Button — listet, was noch fehlt.
    incomplete: {
      title: "Bitte noch ausfüllen bzw. korrigieren:",
      businessConsent: "Bestätigung als Unternehmer",
      withdrawalConsent: "Zustimmung zu AGB und Widerrufsbelehrung",
    },
  },

  // Business-Registrierung (kostenpflichtig, fuehrt direkt in den Stripe-Checkout).
  signupCheckout: {
    badge: "Plus · €7.99/Monat",
    title: "Dein Restaurant registrieren",
    subtitle: "Fülle alle relevanten Informationen aus, damit wir dein Restaurant auf unserer Plattform anzeigen können.",
    ownerName: "Name (Voller legaler Name)",
    restaurantName: "Name des Restaurants",
    shortDescription: "Kurze Beschreibung",
    // Im Original stand hier "Buisness" — Tippfehler auf einem Bezahl-Button.
    submit: "💳 Plus-Abo aktivieren (€7.99/Monat)",
    checkoutError: "Fehler beim Checkout",
    checkoutStartError: "Fehler beim Starten des Checkout.",
    businessConsent: "Ich bestätige, dass ich als Unternehmer / Gewerbetreibender handle und diese Plattform ausschließlich im geschäftlichen Rahmen nutze.",
    withdrawalPrefix: "Ich verlange ausdrücklich, dass die Leistung sofort beginnt, und nehme zur Kenntnis, dass ein etwaiges Widerrufsrecht mit vollständiger Vertragserfüllung erlischt. Es gelten die",
    bindingNote: "",
  },

  about: {
    eyebrow: "Über uns",
    title: "Wer hinter WhatIsOnMyMenu steckt",
    intro: "WhatIsOnMyMenu ist kein Konzern und kein Startup mit Investorengeld. Die Plattform wird von einer Person entwickelt und betrieben — das heißt kurze Wege, direkte Antworten und keine Hotline-Warteschleife.",
    personTitle: "Felix Mayer",
    personRole: "Gründer & Entwickler",
    personText: "Ich entwickle WhatIsOnMyMenu von der Datenbank bis zur Speisekarte, die Ihre Gäste am Tisch sehen. Wenn Ihnen etwas fehlt oder etwas nicht funktioniert, landet Ihre Nachricht direkt bei mir.",
    contactTitle: "Kontakt",
    contactText: "Fragen zur Plattform, zu einem Tarif oder ein Problem mit Ihrer Speisekarte? Schreiben Sie einfach.",
    email: "support@whatisonmymenu.com",
    legalTitle: "Rechtliches",
    legalText: "Anbieterkennzeichnung, Anschrift und Verantwortlicher nach § 18 Abs. 2 MStV stehen im Impressum.",
    imprintLink: "Zum Impressum",
    privacyLink: "Zur Datenschutzerklärung",
  },

  // Impressum (ImprintPage.js). Name, Anschrift und E-Mail stehen NICHT hier,
  // sondern einmalig in ImprintPage.js — beide Sprachen zeigen dieselben Daten.
  imprint: {
    title: "Impressum",
    lastUpdated: "Stand",
    bindingNote: null,
    providerTitle: "Angaben gemäß § 5 DDG",
    country: "Deutschland",
    contactTitle: "Kontakt",
    emailLabel: "E-Mail",
    vatTitle: "Umsatzsteuer",
    vatText: "Kleinunternehmer im Sinne von § 19 UStG. Es wird keine Umsatzsteuer berechnet.",
    responsibleTitle: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV",
    disputeTitle: "Streitschlichtung",
    disputeText: "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
    contentLiabilityTitle: "Haftung für Inhalte",
    contentLiabilityText: "Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.",
    linkLiabilityTitle: "Haftung für Links",
    linkLiabilityText: "Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich.",
    copyrightTitle: "Urheberrecht",
    copyrightText: "Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.",
  },

  // Eingeloggter Personal-Bereich (/staff). Sprache kommt aus User.language,
  // nicht aus der URL — siehe useUiLanguage.js.
  staff: {
    common: {
      loading: "Laden...",
      signInRequired: "Bitte einloggen",
      noAccess: "Kein Zugriff",
      noRestaurantId: "Keine Restaurant-ID",
      noRestaurantGiven: "Kein Restaurant angegeben.",
      proRequired: "Premium-Abo erforderlich",
      loadError: "Fehler beim Laden",
      saveError: "Fehler beim Speichern",
      deleteError: "Fehler beim Löschen",
      updateError: "Fehler beim Aktualisieren",
      back: "Zurück",
      save: "Speichern",
      saving: "Speichert...",
      backToDashboard: "Zurück zum Dashboard",
      upgradeNow: "Jetzt upgraden",
      refresh: "Aktualisieren",
      cancel: "Abbrechen",
      edit: "Bearbeiten",
      delete: "Löschen",
    },
    roles: {
      manager: "Manager",
      waiter: "Kellner",
      kitchen: "Küchenleitung",
      owner: "Owner",
    },
    dashboard: {
      welcome: "Willkommen zurück",
      noRestaurantAssigned: "Kein Restaurant zugewiesen",
      noRestaurantAssignedHint: "Dein Restaurant-Inhaber muss dich zuerst hinzufügen und genehmigen.",
      orders: "Bestellungen",
      availability: "Verfügbarkeit",
      calendar: "Aktionen & Events",
      inventory: "Lager & Lieferanten",
      noPermissions: "Dir ist hier aktuell nichts freigeschaltet. Frag den Restaurant-Inhaber.",
    },
    orders: {
      title: "Bestellungen",
      empty: "Keine offenen Bestellungen",
      autoRefresh: "Aktualisiert automatisch alle 15 Sekunden",
      total: "Gesamt",
      statusUpdated: "Status aktualisiert",
      completed: "Bestellung abgeschlossen",
      inProgress: "In Bearbeitung",
      done: "Erledigt",
      new: "Neu",
      accept: "Annehmen",
      markDone: "Erledigt ✓",
      note: "Anmerkung",
    },
    availability: {
      title: "Verfügbarkeit verwalten",
      available: "Verfügbar",
      soldOut: "Ausverkauft",
      proHint: "Die Verfügbarkeitsverwaltung ist ausschließlich für Premium-Abonnenten verfügbar.",
      allAvailable: "Alle verfügbar",
      allSoldOut: "Alle ausverkauft",
      noDishes: "Keine Gerichte im Menü gefunden.",
      countAvailable: "{n} verfügbar",
      countUnavailable: "{n} nicht verfügbar",
    },
    calendar: {
      title: "Aktionen & Events",
      empty: "Noch keine Einträge.",
      titleField: "Titel",
      description: "Beschreibung",
      from: "Von",
      to: "Bis",
      allDay: "Ganztägig",
      multiDay: "Mehrtägig (Zeitraum über mehrere Tage)",
      pickDish: "Gericht auswählen",
      typeAktion: "Aktion",
      typeEvent: "Event",
      typeTagesgericht: "Tagesgericht",
      newEntry: "+ Neuer Eintrag",
    },
  },

  footer: {
    tagline: "Die einfachste Art, professionelle digitale Speisekarten zu erstellen.",
    product: "Produkt",
    support: "Support",
    company: "Unternehmen",
    rights: "Alle Rechte vorbehalten.",
    privacy: "Datenschutz",
    terms: "AGB",
    withdrawal: "Widerruf",
    imprint: "Impressum",
  },

  cookieBanner: {
    title: "Cookies",
    message: "Wir nutzen nur technisch notwendige Cookies: für die Anmeldung, für Sicherheit (Cloudflare) und für Zahlungen (Stripe).",
    privacy: "Datenschutzerklärung",
    accept: "Verstanden",
  },
};

export default de;
