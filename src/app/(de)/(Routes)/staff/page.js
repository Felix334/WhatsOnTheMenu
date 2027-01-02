"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Suspense } from "react";
import { useUiLanguage } from "@/app/components/useUiLanguage";
import UiLanguageSwitcher from "@/app/components/UiLanguageSwitcher";
import { useStaffAccess } from "@/app/components/useStaffAccess";

// Kachel erscheint, sobald eines der Rechte vorliegt; die Seite selbst zeigt nur Erlaubtes.
const AREAS = [
  { key: "orders", path: "/staff/orders", icon: "🍽️", color: "bg-gray-900 hover:bg-gray-700", permission: "readOrder" },
  { key: "availability", path: "/staff/availability", icon: "🧑‍🍳", color: "bg-orange-600 hover:bg-orange-700", permission: "editAvailability" },
  { key: "calendar", path: "/staff/calendar", icon: "📅", color: "bg-purple-600 hover:bg-purple-700", permission: "readCalendar" },
  { key: "inventory", path: "/staff/inventory", icon: "📦", color: "bg-teal-700 hover:bg-teal-800", permission: ["readInventory", "readSupplier"] },
];

function StaffDashboardContent() {
  const { data: session, status } = useSession();
  const { t } = useUiLanguage();
  const tc = t.staff.common;
  const td = t.staff.dashboard;
  const roleLabels = t.staff.roles;
  const { restaurants, loading, error } = useStaffAccess();

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">{tc.loading}</div>;
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-2">
          <p className="text-2xl">🔒</p>
          <p className="font-semibold">{tc.signInRequired}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">{tc.loading}</div>;
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">{tc.loadError}</div>;
  }

  const userID = session.user.id;
  const isOwner = session.user.role === "Owner";

  if (restaurants.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-3 max-w-sm">
          <p className="text-4xl">👋</p>
          <p className="font-semibold text-gray-800 text-lg">{isOwner ? tc.proRequired : td.noRestaurantAssigned}</p>
          {!isOwner && <p className="text-sm text-gray-500">{td.noRestaurantAssignedHint}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <p className="text-sm text-gray-500">{td.welcome}</p>
          <h1 className="text-2xl font-bold text-gray-900">{session.user.name}</h1>
          <div className="mt-2 flex justify-center">
            <UiLanguageSwitcher />
          </div>
        </div>

        <div className="space-y-3">
          {restaurants.map((r) => {
            const labels = r.role === "owner" ? [roleLabels.owner] : [...(r.role ? [roleLabels[r.role]] : []), ...r.roleNames];
            const areas = AREAS.filter((area) => [area.permission].flat().some((p) => r.permissions.includes(p)));
            return (
              <div key={r.restaurantId} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                <p className="font-semibold text-gray-900">{r.restaurantName}</p>
                {labels.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {labels.map((label, i) => (
                      <span key={i} className="text-sm font-semibold px-3 py-1 rounded-full border bg-green-100 text-green-800 border-green-200">
                        {label}
                      </span>
                    ))}
                  </div>
                )}
                <div className="space-y-2">
                  {areas.map((area) => (
                    <Link key={area.key} href={{ pathname: area.path, query: { restaurantID: r.restaurantId, userID } }} className={`flex items-center gap-3 w-full text-white font-semibold rounded-xl px-4 py-3 transition-colors ${area.color}`}>
                      <span className="text-xl">{area.icon}</span>
                      <span>{td[area.key]}</span>
                    </Link>
                  ))}
                  {areas.length === 0 && <p className="text-sm text-gray-500">{td.noPermissions}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function StaffDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center" />}>
      <StaffDashboardContent />
    </Suspense>
  );
}
