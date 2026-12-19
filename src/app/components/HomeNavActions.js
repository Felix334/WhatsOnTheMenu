"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import LoginForm from "./Anmelden";
import Profile from "./Profile";
import RenderUserID from "./renderUserID";
import LanguageSwitcher from "./LanguageSwitcher";
import { AdminLink } from "./renderDynamicLinks";
import { localizedPath } from "@/i18n/config";

// Fehlgeschlagener OAuth-Login landet auf /?error=... — Hinweis zeigen und das
// Login-Fenster wieder oeffnen. useSearchParams steht in einer eigenen kleinen
// Suspense-Grenze, sonst faellt beim Prerendern die ganze Seite auf den Fallback.
function AuthErrorToast({ t, locale, onAuthError }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const authError = searchParams.get("error");
    if (!authError) return;
    toast.error(authError === "OAuthAccountNotLinked" ? t.auth.accountNotLinked : t.auth.signInFailed);
    onAuthError();
    router.replace(localizedPath("/", locale), { scroll: false });
  }, [searchParams, router, t, locale, onAuthError]);

  return null;
}

// Einziger interaktiver Teil der Startseite (Kopfzeile rechts): Anmelden bzw.
// Profil-Menue, Admin-Link, Sprachumschalter. Der Rest der Seite ist statisches
// Server-HTML. Der Admin-Link ist nur Komfort — /Admin prueft die Middleware.
export default function HomeNavActions({ t, locale, loginLabel, className = "" }) {
  const [renderLogin, setRenderLogin] = useState(false);
  const { data: session, status } = useSession();

  const authorized = status === "authenticated" && !!session?.user?.id;
  const isAdmin = authorized && session?.user?.role === "Admin";
  const showLogin = useCallback(() => setRenderLogin(true), []);

  return (
    <>
      <Suspense fallback={null}>
        <AuthErrorToast t={t} locale={locale} onAuthError={showLogin} />
      </Suspense>
      <Suspense fallback={null}>
        <RenderUserID />
      </Suspense>

      {isAdmin && (
        <span className={className}>
          <Suspense fallback={null}>
            <AdminLink labels={t.links} />
          </Suspense>
        </span>
      )}
      <LanguageSwitcher locale={locale} label={t.nav.language} />
      {authorized ? (
        <Profile t={t.profileMenu} locale={locale} />
      ) : (
        <button type="button" onClick={() => setRenderLogin(true)} className={className}>
          {loginLabel}
        </button>
      )}

      {renderLogin && (
        <div className="fixed align-top grid z-10 mt-0 top-0">
          <LoginForm renderLogin={setRenderLogin} t={t.auth} locale={locale} />
        </div>
      )}
    </>
  );
}
