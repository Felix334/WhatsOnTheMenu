"use server";

import Mailgun from "mailgun.js";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { adminMailSchema } from "@/lib/schemas/adminMail";

const MAILGUN_DOMAIN = "support.whatisonmymenu.com";

export async function sendTestMail(input) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "Admin") {
    return { ok: false, error: "Nicht berechtigt" };
  }

  // Eingaben kommen vom Client — immer serverseitig validieren
  const parsed = adminMailSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" };
  }
  const { to, subject, text } = parsed.data;

  if (!process.env.MAIL_GUN_API_KEY) {
    return { ok: false, error: "MAIL_GUN_API_KEY ist nicht gesetzt" };
  }

  // Node 18+ hat FormData global, das Paket form-data ist nicht nötig
  const mailgun = new Mailgun(FormData);
  const mg = mailgun.client({
    username: "api",
    key: process.env.MAIL_GUN_API_KEY,
    // Für EU-Domains: url: "https://api.eu.mailgun.net"
  });

  try {
    const data = await mg.messages.create(MAILGUN_DOMAIN, {
      from: "WhatIsOnMyMenu <support@whatisonmymenu.com>",
      to: [to],
      subject,
      text,
    });
    return { ok: true, id: data.id ?? null };
  } catch (error) {
    console.error("Mailgun-Fehler:", error);
    return { ok: false, error: error?.message ?? "Senden fehlgeschlagen" };
  }
}
