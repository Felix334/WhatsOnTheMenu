// English copy for the public pages.
//
// Deliberately NOT a literal translation of de.js. The German wording is built
// around terms Germans type into Google ("Speisekarte erstellen"); the English
// wording is built around what English speakers actually search for:
// "QR code menu", "digital menu for restaurants", "restaurant menu maker".
// Translating word for word would miss those phrases entirely.

// Features per plan — ONE list for the home page, /pricing and the plan chooser.
// Must match the server-side checks (see the comment in de.js).
const PLAN_FEATURES = {
  free: ["Up to 10 categories", "Up to 80 dishes", "QR code & QR designer", "Allergen labeling", "Colour presets & all fonts"],
  plus: ["Up to 25 categories", "Up to 150 dishes", "Everything in Free", "Custom subdomain", "Custom colours & design templates", "Event calendar (30 entries, 30 days ahead)", "Bulk price changes", "Printable menu"],
  premium: ["Up to 50 categories", "Up to 300 dishes", "Everything in Plus", "Event calendar (100 entries, 1 year ahead)", "Staff management with roles", "Table ordering", "Sold-out indicators", "Inventory & suppliers", "Custom colours for the header too"],
};

import dashboard from "./dashboard.en";

const en = {
  dashboard,

  meta: {
    home: {
      title: "QR Code Menu Maker | Free Digital Menus for Restaurants",
      description: "Create a free digital menu for your restaurant and share it with a QR code. No app, no software to install — build and update your menu right in the browser.",
      ogTitle: "Create a QR Code Menu for Your Restaurant",
      ogDescription: "Build a digital menu your guests open by scanning a QR code.",
    },
    pricing: {
      title: "Pricing & Plans",
      description: "Every plan at a glance: a free tier, Plus at €7.99/month. QR code menus for restaurants, cancel any month.",
    },
    howItWorks: {
      title: "How It Works – Build a QR Code Menu in Minutes",
      description: "Three steps to a digital menu: create an account, add your dishes, print the QR code. Nothing to install.",
    },
    team: {
      title: "Our Team",
      description: "WhatIsOnMyMenu is built and run by founder Felix Mayer – no corporation, no call centre. Questions about plans or your digital menu go straight to him.",
    },
    imprint: {
      title: "Legal Notice",
      description: "Legal notice and provider information under § 5 DDG for WhatIsOnMyMenu.com – the platform for QR code menus.",
    },
  },

  // Language suggestion banner. These strings are shown in the TARGET language
  // — a visitor who can't read the current one still needs to understand the
  // offer. So "banner" from en.js is what appears on the German page.
  banner: {
    message: "This page is also available in English.",
    action: "View in English",
    dismiss: "Dismiss",
  },

  // Labels for the shared link components (renderDynamicLinks.js).
  links: {
    alreadyActive: "Already active",
    subscribe: "Choose this plan",
    howItWorks: "How it works",
    adminConsole: "Admin console",
    checkNow: "Enquire now",
    bookDemo: "Book a demo",
    registerFree: "Sign up free",
    home: "Home",
    profile: "Profile",
    logout: "Log out",
  },

  auth: {
    accountNotLinked: "This email is already linked to a different sign-in method.",
    signInFailed: "Sign-in was cancelled or failed. Please try again.",
    // Login-Fenster (Anmelden.js)
    welcomeBack: "Welcome back",
    loginHint: "Sign in with your Google account to continue.",
    googleButton: "Sign in with Google",
    googleRedirect: "Redirecting to Google…",
    googleFailed: "Google sign-in failed. Please try again.",
    cancel: "Cancel",
  },

  // Profil-Menue oben rechts (Profile.js)
  profileMenu: {
    open: "Open profile menu",
    avatarAlt: "Profile picture",
    account: "My account",
    dashboard: "Dashboard",
    partnerProgram: "Partner programme",
    settings: "Settings",
    staffArea: "Staff area",
    logout: "Log out",
    roles: { Admin: "Admin", Owner: "Restaurant owner", Staff: "Staff member" },
  },

  // Account page (/account, components/AccountPage.js).
  account: {
    metaTitle: "My account",
    loading: "Loading…",
    signInFirst: "Please sign in.",
    avatarAlt: "Profile picture",
    detailsTitle: "Account details",
    name: "Name",
    email: "Email",
    role: "Role",
    subscription: "Plan",
    subscriptionStatus: "Plan status",
    restaurant: "Restaurant",
    memberSince: "Member since",
    roles: {
      Admin: "Administrator",
      Owner: "Restaurant owner",
      Staff: "Staff member",
      Manager: "Manager",
      Executive: "Executive",
      User: "User",
    },
    // Stripe subscription statuses; unknown values are shown as they are.
    subscriptionStatuses: {
      active: "Active",
      trialing: "Trial",
      past_due: "Payment overdue",
      canceled: "Cancelled",
      unpaid: "Unpaid",
      incomplete: "Incomplete",
    },
    deleteTitle: "Delete account",
    deleteHintOwner: "Deleting your account also removes your restaurant with all its data and cancels any running subscription.",
    deleteHint: "You can permanently delete your account here.",
    deleteButton: "Delete account",
    deleting: "Deleting…",
    confirmTitle: "Really delete your account?",
    confirmWithRestaurant: "Your account AND your restaurant (including menu, dishes, orders and staff) will be permanently deleted. An active subscription is cancelled automatically. This cannot be undone.",
    confirmWithoutRestaurant: "Your account will be permanently deleted. This cannot be undone.",
    confirmButton: "Delete permanently",
    deleteSuccess: "Account deleted.",
    deleteError: "Could not delete the account.",
  },

  nav: {
    features: "Features",
    howItWorks: "How it works",
    pricing: "Pricing",
    faq: "FAQ",
    login: "Sign in",
    profile: "Profile",
    adminConsole: "Admin console",
    openMenu: "Open menu",
    language: "Language",
  },

  home: {
    hero: {
      titleBefore: "Build a QR code menu in ",
      titleHighlight: "just a few minutes",
      titleAfter: " — no AI required",
      subtitle: "All 14 EU allergens per dish, an editor as simple as filling in a form, and a free plan for up to 80 dishes — Plus is just €7.99/month. Guests scan the QR code and see your current menu instantly, no reprinting.",
      ctaPrimary: "Start for free",
      ctaSecondary: "Sign in",
      ctaDemo: "See an example menu",
      bullet1: "Free for up to 80 dishes — no credit card",
      bullet2: "Allergens per EU Regulation 1169/2011",
      phoneAlt: "Digital restaurant menu on a smartphone",
    },
    responsive: {
      title: "Looks right on every device",
      subtitle: "Built for phone, tablet and desktop — no compromises on design.",
      laptopAlt: "Digital menu on a laptop",
      phoneAlt: "Digital menu on a phone",
    },
    features: {
      title: "Everything you need",
      subtitle: "From building your first menu to putting it on the table — every tool in one place.",
      items: [
        {
          icon: "🎨",
          title: "A genuinely simple editor",
          description: "Create, edit and update your menu without any technical knowledge. If you can fill in a form, you can run your menu.",
        },
        {
          icon: "📱",
          title: "QR code included",
          description: "Every menu gets its own QR code automatically. Print it, put it on the table, and guests see your menu the moment they scan.",
        },
        {
          icon: "🌍",
          title: "Premium features",
          description: "Extra tools for a more modern, more interactive experience at the table.",
        },
        {
          icon: "⚡",
          title: "Sold-out updates",
          description: "Mark a dish unavailable and guests see it straight away — no more asking the waiter what's still on.",
        },
        {
          icon: "📊",
          title: "Staff management",
          description: "Split work across your team. Every member gets their own role and only the permissions that role needs.",
        },
        {
          icon: "🎯",
          title: "Designs you can adapt",
          description: "Professional templates that you can match to your restaurant's own branding.",
        },
      ],
    },
    steps: {
      title: "Your digital menu in three steps",
      subtitle: "Nothing to download, no technician to book — everything runs in the browser.",
      items: [
        { title: "Create a free account", description: "Enter your restaurant's name and address, sign in with Google — done. No credit card needed." },
        { title: "Add your dishes", description: "Set up categories and add dishes with price, description and allergens. Change anything, any time." },
        { title: "Print your QR code", description: "Your QR code is generated automatically. Print it, put it on the table — guests scan and see your menu instantly." },
      ],
      more: "Read the full guide",
    },
    benefits: {
      title: "Why go digital?",
      subtitle: "What changes day to day compared with a printed menu.",
      items: [
        { icon: "💶", title: "Change prices without reprinting", description: "New price, new dish, a typo? Fixed in a few clicks — instead of paying for a fresh print run every time." },
        { icon: "🥜", title: "Allergens clearly labelled", description: "All 14 major allergens defined by EU Regulation 1169/2011, selectable per dish. Guests see them right in the menu." },
        { icon: "📲", title: "No app for your guests", description: "A phone camera is all it takes: scan the QR code and the menu opens in the browser. Nothing to install, no account." },
        { icon: "🧼", title: "Always clean, always current", description: "No more worn or stained menus — and no outdated copies lying around." },
      ],
    },
    faq: {
      title: "Frequently asked questions",
      subtitle: "The short answers — anything else, email us at support@whatisonmymenu.com.",
      items: [
        { q: "How much does WhatIsOnMyMenu cost?", a: "The Free plan costs nothing. The Plus plan costs €7.99 per month and can be cancelled monthly." },
        { q: "Do my guests need an app?", a: "No. Guests scan the QR code with their normal phone camera and the menu opens straight in the browser." },
        { q: "Do I need technical skills?", a: "No. You enter dishes, prices and categories in simple forms — just like on any website." },
        { q: "Can I list allergens?", a: "Yes. For every dish you can select the 14 major allergens defined by EU Regulation 1169/2011. They appear next to that dish in the menu." },
        { q: "How quickly do changes show up?", a: "Shortly after you save. Your QR code always stays the same — there's nothing to reprint." },
        { q: "Can I cancel at any time?", a: "Yes, monthly from your account or in the menu editor." },
        { q: "Can I do more than just create menus?", a: "Yes. Depending on your plan there is an event calendar, staff management with roles, and inventory with suppliers." },
      ],
    },
    cta: {
      title: "Ready to put your menu on a QR code?",
      subtitle: "Build your digital menu today — quick, straightforward, and no strings attached.",
      primary: "Get started free",
      secondary: "See pricing",
    },
    pricing: {
      title: "Straightforward pricing",
      subtitle: "Pick the plan that fits your restaurant",
      perMonth: "/month",
      free: "Free",
      comingSoon: "Coming soon",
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

  // Pricing page with checkout (components/PricingPlans.js).
  //
  // The consent statement mirrors the German one sentence by sentence. Terms
  // (AGB) and withdrawal policy exist only in German and are governed by German
  // law — bindingNote says so right inside the checkbox.
  // "{plan}" is replaced with the tier's display name (Plus / Premium).
  pricingPage: {
    eyebrow: "Pricing",
    title: "Choose your plan",
    subtitle: "Start free and switch any time. No hidden costs.",
    free: {
      eyebrow: "Free",
      description: "Perfect for trying it out",
      price: "€0",
    },
    professional: {
      badge: "⭐ Recommended",
      eyebrow: "Most popular",
      description: "Every feature for your restaurant",
    },
    business: {
      eyebrow: "For growing menus",
      description: "More categories, more dishes and your own subdomain",
      price: "€7.99",
    },
    alreadyActive: "Already active",
    start: "Get started",
    activePlan: "Active plan ✓",
    comingSoon: "Coming soon",
    redirecting: "Redirecting…",
    switchPlan: "Switch to this plan",
    subscribe: "Subscribe to {plan}",
    dialogTitle: "Restaurant details for {plan}",
    dialogDescription: "Your restaurant is created automatically once payment is complete.",
    countryHint: "Determines the VAT on your invoice.",
    cancel: "Cancel",
    processing: "Processing…",
    pay: "Pay with Stripe",
    currentPlan: "Current plan:",
    portalError: "Could not open the Stripe portal",
    noCheckoutUrl: "No checkout URL received",
    checkoutFailed: "Checkout failed",
    consent: {
      before: "I confirm that I am ",
      strong: "acting as a business",
      after: ". I expressly request that the service begins immediately and acknowledge that any right of withdrawal expires once the contract has been fully performed. This is subject to the",
      terms: "Terms",
      and: "and the",
      withdrawal: "withdrawal policy",
      bindingNote: "The linked documents are in German and governed by German law; the German wording is legally binding.",
    },
  },

  howItWorks: {
    hero: {
      badge: "How it works",
      titleLine1: "Your digital menu —",
      titleLine2: "ready in a few minutes",
      subtitle: "WhatIsOnMyMenu gives your restaurant a digital menu that guests open by scanning a QR code at the table. No app to download, no reprinting, always up to date.",
      ctaPrimary: "Start for free",
      ctaSecondary: "See all plans",
    },
    steps: {
      eyebrow: "For restaurants",
      title: "Four steps to your own menu",
      subtitle: "From signing up to a QR code on the table — quicker than you'd expect.",
      items: [
        { number: "1", icon: "👤", title: "Sign up free", text: "Sign in with your Google account in seconds — no credit card needed. You start on the free plan straight away." },
        { number: "2", icon: "🍽️", title: "Add your restaurant & menu", text: "Enter your restaurant details and build your menu: categories, dishes, prices, descriptions and allergens." },
        { number: "3", icon: "🎨", title: "Make it yours", text: "Pick colours, fonts and a hero design that suit your restaurant, so the menu looks like your brand rather than a template." },
        { number: "4", icon: "📲", title: "Share the QR code", text: "Generate your QR code, print it and put it on the tables. Guests scan it and your menu opens instantly." },
      ],
    },
    features: {
      eyebrow: "Features",
      title: "Everything your menu needs",
      subtitle: "Design, allergens, staff roles and orders — all in one place.",
      items: [
        { icon: "📋", title: "Digital menu", text: "Organise what you serve into groups, categories and dishes, each with prices and descriptions." },
        { icon: "🔳", title: "QR code generator", text: "Every restaurant gets its own QR code. Print it once — edits go live immediately, so it never goes stale." },
        { icon: "🎨", title: "Your own design", text: "Background colours, fonts and per-category accents. From the Plus plan on you can pick any colour and use ready-made design templates." },
        { icon: "⚠️", title: "Allergens & ingredients", text: "Record allergens per dish so guests can see what's in their food at a glance — clear and compliant." },
        { icon: "🟢", title: "Live availability", text: "Mark a dish sold out with one click and guests see it right away — on the Premium plan." },
        { icon: "⭐", title: "Google reviews", text: "Add your Google review link and guests find it right on your menu." },
        { icon: "👥", title: "Staff management", text: "Invite your team and create your own roles with individually chosen permissions, permanent or time-limited — on the Premium plan." },
        { icon: "🧾", title: "Table orders", text: "Take orders per table and track them from open to confirmed to done — on the Premium plan." },
        { icon: "📍", title: "Multiple locations", text: "Manage addresses, opening hours and booking contacts — including restaurants with several sites." },
      ],
    },
    guests: {
      eyebrow: "For your guests",
      title: "Scan, browse, enjoy",
      subtitle: "All your guests need is their phone — no app, no account.",
      items: [
        { icon: "📷", title: "Just scan", text: "Point the phone camera at the QR code — no download, no app, no account required." },
        { icon: "🔎", title: "Everything at a glance", text: "Dishes, prices, descriptions and allergens, laid out to read easily on any phone." },
        { icon: "🥜", title: "See allergens", text: "One tap shows which allergens a dish contains — useful for guests with intolerances." },
        { icon: "🆕", title: "Always current", text: "Price changes and sold-out dishes appear straight away. No more out-of-date menus." },
      ],
    },
    plans: {
      eyebrow: "Plans",
      title: "Start free, upgrade when you're ready",
      subtitle: "The free plan gives you a full digital menu with a QR code at no cost. Unlock more categories, dishes and features whenever you need them.",
      cta: "Compare plans",
    },
    cta: {
      title: "Ready to put your menu on a QR code?",
      subtitle: "Set up your restaurant for free and share your menu with guests today.",
      button: "Start for free",
    },
  },

  tierChooser: {
    eyebrow: "Plans",
    title: "Choose your plan",
    subtitle: "Start free and switch whenever you like. No hidden costs.",
    recommended: "⭐ Recommended",
    activePlan: "Current plan",
    currentPlan: "Your plan:",
    loading: "Loading…",
    signInFirst: "Please sign in first",
    perMonth: "/month",
    tiers: {
      free: {
        name: "Free",
        label: "Free",
        price: "€0",
        description: "Ideal for trying things out",
        features: PLAN_FEATURES.free,
        cta: "Start for free",
      },
      professional: {
        name: "Premium",
        label: "Most popular",
        price: "",
        description: "Every feature for your business",
        features: PLAN_FEATURES.premium,
        cta: "Subscribe to Premium",
      },
      business: {
        name: "Plus",
        label: "Plus",
        price: "€7.99",
        description: "More room for a growing menu",
        features: PLAN_FEATURES.plus,
        cta: "Subscribe to Plus",
      },
    },
  },

  signup: {
    badge: "Free · €0/month",
    title: "Register your restaurant",
    subtitle: "Fill in the details below so we can display your restaurant.",
    loading: "Loading…",
    signInFirst: "Please sign in first",
    submit: "Create free account",
    proUpgrade: "💳 Upgrade to Premium (€14.99/month)",
    successAlert: "Restaurant registered successfully!",
    successInline: "Restaurant registered successfully!",
    saveError: "Could not save your restaurant",
    alreadySubscribed: {
      title: "You already have a plan",
      text: "You're registered and your subscription is active. Manage your restaurant from your profile.",
    },
    fields: {
      ownerName: "Owner's name",
      restaurantName: "Restaurant name",
      email: "Email",
      postalCode: "Postcode",
      city: "City",
      street: "Street",
      houseNumber: "House number",
      country: "Country",
      phone: "Phone number",
      website: "Website",
      category: "Category",
      description: "Description",
      categoryPlaceholder: "Please choose",
      countryHint: "Determines which country your restaurant is listed under.",
      phoneHint: "Include the country code, e.g. +33…",
    },
    consent: {
      business: "I confirm that I am acting as a business and will use this platform for commercial purposes only.",
      businessStrong: "acting as a business",
      withdrawalPrefix: "For the Premium upgrade only: I expressly request that the service begins immediately and acknowledge that any right of withdrawal expires once the contract has been fully performed. This is subject to the",
      terms: "Terms",
      and: "and the",
      withdrawal: "withdrawal policy",
      // Wichtig: die verlinkten Dokumente sind deutschsprachig und unterliegen
      // deutschem Recht. Die englische Fassung dient nur dem Verstaendnis.
      bindingNote: "The linked documents are in German and governed by German law; the German wording is legally binding.",
    },
    // Validation messages — passed into the Zod schema.
    validation: {
      ownerName: "Please enter a name",
      restaurantName: "Please enter a restaurant name",
      email: "Invalid email address",
      postalCode: "Postcode is required",
      city: "City is required",
      street: "Street is required",
      houseNumber: "House number is required",
      country: "Please choose a country",
      phoneShort: "Phone number is too short",
      phoneLong: "Phone number is too long",
      phoneInvalid: "Phone number is not valid",
      website: "Website must be a valid URL",
      category: "Please choose a category",
      description: "Two to three sentences at most (300 characters)",
    },
    // Hint below the disabled submit button — lists what is still missing.
    incomplete: {
      title: "Please complete or correct the following:",
      businessConsent: "Confirmation that you act as a business",
      withdrawalConsent: "Consent to the terms and withdrawal policy",
    },
  },

  // Business registration (paid, goes straight into the Stripe checkout).
  signupCheckout: {
    badge: "Plus · €7.99/month",
    title: "Register your restaurant",
    subtitle: "Fill in the details below so we can list your restaurant on the platform.",
    ownerName: "Name (full legal name)",
    restaurantName: "Restaurant name",
    shortDescription: "Short description",
    submit: "💳 Activate Plus plan (€7.99/month)",
    checkoutError: "Checkout failed",
    checkoutStartError: "Could not start the checkout.",
    businessConsent: "I confirm that I am acting as a business and will use this platform for commercial purposes only.",
    withdrawalPrefix: "I expressly request that the service begins immediately and acknowledge that any right of withdrawal expires once the contract has been fully performed. This is subject to the",
    bindingNote: "The linked documents are in German and governed by German law; the German wording is legally binding.",
  },

  about: {
    eyebrow: "About us",
    title: "The people behind WhatIsOnMyMenu",
    intro: "WhatIsOnMyMenu isn't a corporation or a venture-funded startup. One person builds and runs it — which means short paths, direct answers and no support queue.",
    personTitle: "Felix Mayer",
    personRole: "Founder & developer",
    personText: "I build WhatIsOnMyMenu from the database all the way to the menu your guests see at the table. If something is missing or broken, your message reaches me directly.",
    contactTitle: "Contact",
    contactText: "Questions about the platform, a plan, or trouble with your menu? Just get in touch.",
    email: "support@whatisonmymenu.com",
    legalTitle: "Legal",
    legalText: "Provider details, postal address and the person responsible under § 18(2) MStV are listed in the legal notice.",
    imprintLink: "View legal notice",
    privacyLink: "View privacy policy",
  },

  // Legal notice (ImprintPage.js). Name, address and e-mail are NOT here but
  // defined once in ImprintPage.js, so both languages show identical data.
  imprint: {
    title: "Legal Notice",
    lastUpdated: "Last updated",
    bindingNote: "This English version is provided for convenience only. The German version (Impressum) is legally binding.",
    providerTitle: "Information pursuant to § 5 DDG (German Digital Services Act)",
    country: "Germany",
    contactTitle: "Contact",
    emailLabel: "E-mail",
    vatTitle: "VAT",
    vatText: "Small business within the meaning of § 19 UStG (German VAT Act). No VAT is charged.",
    responsibleTitle: "Responsible for content pursuant to § 18(2) MStV (German Interstate Media Treaty)",
    disputeTitle: "Dispute resolution",
    disputeText: "We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board.",
    contentLiabilityTitle: "Liability for content",
    contentLiabilityText: "As a service provider, we are responsible for our own content on these pages in accordance with § 7(1) DDG and general law. However, under §§ 8 to 10 DDG we are not obliged to monitor third-party information transmitted or stored, or to investigate circumstances that indicate unlawful activity.",
    linkLiabilityTitle: "Liability for links",
    linkLiabilityText: "Our website contains links to external third-party websites over whose content we have no control. We therefore cannot accept any liability for this external content. The respective provider or operator of the linked pages is always responsible for their content.",
    copyrightTitle: "Copyright",
    copyrightText: "The content and works created by the site operator on these pages are subject to German copyright law. Reproduction, editing, distribution and any kind of use beyond the limits of copyright law require the written consent of the respective author or creator.",
  },

  // Signed-in staff area (/staff). The language comes from User.language,
  // not from the URL — see useUiLanguage.js.
  //
  // Wording kept deliberately short and plain: this runs on a phone, in a
  // kitchen, often read by someone who is not a native speaker.
  staff: {
    common: {
      loading: "Loading…",
      signInRequired: "Please sign in",
      noAccess: "No access",
      noRestaurantId: "No restaurant ID",
      noRestaurantGiven: "No restaurant selected.",
      proRequired: "Premium plan required",
      loadError: "Could not load",
      saveError: "Could not save",
      deleteError: "Could not delete",
      updateError: "Could not update",
      back: "Back",
      save: "Save",
      saving: "Saving…",
      backToDashboard: "Back to dashboard",
      upgradeNow: "Upgrade now",
      refresh: "Refresh",
      cancel: "Cancel",
      edit: "Edit",
      delete: "Delete",
    },
    roles: {
      manager: "Manager",
      waiter: "Waiter",
      kitchen: "Kitchen",
      owner: "Owner",
    },
    dashboard: {
      welcome: "Welcome back",
      noRestaurantAssigned: "No restaurant assigned",
      noRestaurantAssignedHint: "The restaurant owner needs to add and approve you first.",
      orders: "Orders",
      availability: "Availability",
      calendar: "Offers & events",
      inventory: "Inventory & suppliers",
      noPermissions: "Nothing is unlocked for you here right now. Ask the restaurant owner.",
    },
    orders: {
      title: "Orders",
      empty: "No open orders",
      autoRefresh: "Refreshes automatically every 15 seconds",
      total: "Total",
      statusUpdated: "Status updated",
      completed: "Order completed",
      inProgress: "In progress",
      done: "Done",
      new: "New",
      accept: "Accept",
      markDone: "Done ✓",
      note: "Note",
    },
    availability: {
      title: "Manage availability",
      available: "Available",
      soldOut: "Sold out",
      proHint: "Managing availability is available on the Premium plan only.",
      allAvailable: "All available",
      allSoldOut: "All sold out",
      noDishes: "No dishes found on the menu.",
      countAvailable: "{n} available",
      countUnavailable: "{n} sold out",
    },
    calendar: {
      title: "Offers & events",
      empty: "Nothing here yet.",
      titleField: "Title",
      description: "Description",
      from: "From",
      to: "To",
      allDay: "All day",
      multiDay: "Multi-day (spanning several days)",
      pickDish: "Choose a dish",
      typeAktion: "Offer",
      typeEvent: "Event",
      typeTagesgericht: "Dish of the day",
      newEntry: "+ New entry",
    },
  },

  footer: {
    tagline: "The simplest way to build a professional digital menu.",
    product: "Product",
    support: "Support",
    company: "Company",
    rights: "All rights reserved.",
    // Die Rechtsseiten bleiben bewusst deutsch (deutsches Recht) — die Labels
    // werden uebersetzt, damit die Navigation lesbar bleibt, die Dokumente
    // dahinter nicht.
    privacy: "Privacy",
    terms: "Terms",
    withdrawal: "Right of withdrawal",
    imprint: "Legal notice",
  },

  // Cookie notice (cookieWin.js). The linked privacy policy stays German.
  cookieBanner: {
    title: "Cookies",
    message: "We only use strictly necessary cookies: for signing in, for security (Cloudflare) and for payments (Stripe).",
    privacy: "Privacy policy (German)",
    accept: "Got it",
  },
};

export default en;
