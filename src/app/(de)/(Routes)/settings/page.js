"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { TIER_LABELS } from "@/lib/tierLabels";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DynamicLink } from "@/app/components/DynamicLink";
import { StaffSection } from "./components/StaffSection";

// ─── Abonnement-Verwaltung ────────────────────────────────────────────────────
const TIER_COLORS = {
  FreeTier: "bg-gray-100 text-gray-700",
  Professional: "bg-amber-100 text-amber-800",
  Business: "bg-orange-100 text-orange-800",
  Individuell: "bg-orange-100 text-orange-800",
};

function TierBadge({ tier }) {
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${TIER_COLORS[tier] ?? "bg-gray-100 text-gray-700"}`}>
      {TIER_LABELS[tier] ?? "Kein Tarif"}
    </span>
  );
}

function SubscriptionSection({ plan, setPlan, loading }) {
  const sub = plan?.subscription;
  const setSub = (update) => setPlan((prev) => ({ ...prev, subscription: update(prev.subscription) }));
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [working, setWorking] = useState(false);

  const handleCancel = async () => {
    setWorking(true);
    const res = await fetch("/api/payment/cancel", { method: "POST" });
    if (res.ok) {
      setSub((prev) => ({ ...prev, cancelAtPeriodEnd: true, status: "canceling" }));
      toast.success("Abonnement wird zum Periodenende gekündigt");
    } else {
      toast.error("Fehler beim Kündigen");
    }
    setWorking(false);
    setConfirmCancel(false);
  };

  const handleReactivate = async () => {
    setWorking(true);
    const res = await fetch("/api/payment/reactivate", { method: "POST" });
    if (res.ok) {
      setSub((prev) => ({ ...prev, cancelAtPeriodEnd: false, status: "active" }));
      toast.success("Abonnement reaktiviert");
    } else {
      toast.error("Fehler beim Reaktivieren");
    }
    setWorking(false);
  };

  const openPortal = async () => {
    setWorking(true);
    const data = await fetch("/api/payment/portal", { method: "POST" })
      .then((res) => res.json())
      .catch(() => ({}));
    if (data.url) window.location.href = data.url;
    else { toast.error("Portal konnte nicht geöffnet werden"); setWorking(false); }
  };

  if (loading) return <p className="text-sm text-gray-400">Lädt…</p>;

  // Nicht als "kein Abo" anzeigen — sonst bucht ein zahlender Kunde noch einmal.
  if (!plan || plan.stripeError) {
    return (
      <Card>
        <CardContent className="pt-6">
          {plan && <div className="mb-4"><TierBadge tier={plan.tier} /></div>}
          <p className="text-sm text-gray-500 mb-4">Deine Abo-Daten konnten gerade nicht geladen werden. An deinem Abo ändert das nichts.</p>
          <Button variant="outline" onClick={() => window.location.reload()}>Erneut versuchen</Button>
        </CardContent>
      </Card>
    );
  }

  if (!sub) {
    const isPaid = plan.tier === "Professional" || plan.tier === "Business";
    return (
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Aktueller Tarif</h2>
        </CardHeader>
        <CardContent>
          <div className="mb-4"><TierBadge tier={plan.tier} /></div>
          <p className="text-sm text-gray-500 mb-4">
            {isPaid
              ? "Dieser Tarif ist freigeschaltet, aber mit keinem laufenden Stripe-Abo verknüpft. Es gibt hier deshalb nichts zu kündigen oder zu verlängern."
              : "Du hast kein kostenpflichtiges Abonnement."}
          </p>
          <Button asChild><Link href="/de/pricing">Tarife ansehen</Link></Button>
        </CardContent>
      </Card>
    );
  }

  const periodEnd = sub.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd * 1000).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })
    : "Ende des Abrechnungszeitraums";

  const paymentOpen = ["past_due", "unpaid", "incomplete"].includes(sub.status);
  const isCanceling = sub.cancelAtPeriodEnd;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Aktuelles Abonnement</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <TierBadge tier={plan.tier} />
            {isCanceling ? (
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-50 text-red-700 border border-red-200">
                Läuft aus: {periodEnd}
              </span>
            ) : paymentOpen ? (
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-50 text-amber-800 border border-amber-200">
                Zahlung offen
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200">
                Aktiv · Verlängerung: {periodEnd}
              </span>
            )}
          </div>

          {isCanceling && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
              Du behältst bis zum <strong>{periodEnd}</strong> vollen Zugang. Danach wird dein Konto auf {TIER_LABELS.FreeTier} zurückgesetzt.
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="outline" onClick={openPortal} disabled={working}>
              Zahlungsmethode ändern
            </Button>
            {isCanceling ? (
              <Button onClick={handleReactivate} disabled={working}>
                {working ? "Wird reaktiviert…" : "Kündigung rückgängig machen"}
              </Button>
            ) : (
              <Button variant="destructive" onClick={() => setConfirmCancel(true)} disabled={working}>
                Abonnement kündigen
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Abonnement kündigen?</DialogTitle>
            <DialogDescription>
              Du behältst deinen Zugang bis zum <strong>{periodEnd}</strong>. Danach wird dein Konto auf {TIER_LABELS.FreeTier} zurückgesetzt. Du kannst die Kündigung jederzeit rückgängig machen.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmCancel(false)} disabled={working}>Abbrechen</Button>
            <Button variant="destructive" onClick={handleCancel} disabled={working}>
              {working ? "Wird gekündigt…" : "Ja, kündigen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Navigation ───────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: "staff", label: "Mitarbeiter", icon: "👥" },
  { id: "subscription", label: "Abonnement", icon: "💳" },
];

// ─── Seite ────────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { data: session, status } = useSession();
  const [activeSection, setActiveSection] = useState("staff");
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(true);
  const isOwner = session?.user?.role === "Owner";

  useEffect(() => {
    if (!isOwner) return;
    fetch("/api/payment/subscription")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setPlan)
      .catch(() => setPlan(null))
      .finally(() => setPlanLoading(false));
  }, [isOwner]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>;
  }

  if (!isOwner) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Kein Zugriff</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <DynamicLink href="/dashboard" className="inline-block mb-4 text-sm text-gray-500 hover:text-gray-900">
          ← Zurück zum Dashboard
        </DynamicLink>
        <div className="flex flex-wrap items-center gap-3 mb-6 md:mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Einstellungen</h1>
          {plan && (
            <button type="button" onClick={() => setActiveSection("subscription")} title="Abonnement ansehen">
              <TierBadge tier={plan.tier} />
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Sidebar */}
          <nav className="flex gap-2 md:block md:w-48 shrink-0 md:space-y-1">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                aria-current={activeSection === s.id ? "page" : undefined}
                className={`flex-1 md:w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                  activeSection === s.id
                    ? "bg-white shadow-sm text-gray-900"
                    : "text-gray-600 hover:bg-white hover:text-gray-900"
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </nav>

          {/* Inhalt */}
          <div className="flex-1 min-w-0">
            {activeSection === "staff" && <StaffSection />}
            {activeSection === "subscription" && <SubscriptionSection plan={plan} setPlan={setPlan} loading={planLoading} />}
          </div>
        </div>
      </div>
    </div>
  );
}
