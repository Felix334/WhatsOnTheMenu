"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { locales, localeNames, localizedPath, stripLocale } from "@/i18n/config";
import { useUiLanguage } from "./useUiLanguage";

/**
 * Sprachumschalter.
 *
 * Bewusst echte <Link>-Elemente statt eines JS-Handlers: Google folgt Links,
 * aber keinen onClick-Handlern. Der Umschalter ist damit gleichzeitig ein
 * Crawling-Pfad zu den uebersetzten Seiten — zusaetzlich zu hreflang.
 *
 * hreflang auf dem Link sagt dem Crawler direkt, in welche Sprache er fuehrt.
 *
 * Eingeloggt wird die Wahl zuerst als Kontosprache (User.language) gespeichert
 * und erst dann navigiert: Die Middleware leitet eingeloggte Nutzer auf ihre
 * Kontosprache um — ein reiner Link-Klick wuerde sofort zurueckspringen.
 */
export default function LanguageSwitcher({ locale, label }) {
  const pathname = usePathname() || "/";
  const basePath = stripLocale(pathname);
  const router = useRouter();
  const { status } = useSession();
  const { setLanguage, pending } = useUiLanguage();

  const handleSelect = async (event, target, href) => {
    if (status !== "authenticated") return; // normaler Link
    event.preventDefault();
    try {
      await setLanguage(target);
      router.push(href);
    } catch (err) {
      console.error("Sprache konnte nicht gespeichert werden:", err);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={label} disabled={pending} className="gap-1.5">
          <Globe className="h-4 w-4" />
          <span className="uppercase text-xs font-medium">{locale}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {locales.map((l) => {
          const href = localizedPath(basePath, l);
          return (
            <DropdownMenuItem key={l} asChild>
              <Link href={href} hrefLang={l} lang={l} onClick={(e) => handleSelect(e, l, href)} className={l === locale ? "font-semibold" : undefined}>
                {localeNames[l]}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
