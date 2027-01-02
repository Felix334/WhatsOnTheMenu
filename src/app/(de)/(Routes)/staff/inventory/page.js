"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUiLanguage } from "@/app/components/useUiLanguage";
import { useStaffAccess } from "@/app/components/useStaffAccess";
import { DynamicLink } from "@/app/components/DynamicLink";
import { InventoryWin } from "../../dashboard/components/inventoryWin";

// Dieselbe Lagerverwaltung wie im Owner-Dashboard, beschränkt auf die Rechte des Mitarbeiters.
function StaffInventoryContent() {
  const { t } = useUiLanguage();
  const tc = t.staff.common;
  const router = useRouter();
  const restaurantID = useSearchParams().get("restaurantID");
  const { can, permissions, loading } = useStaffAccess(restaurantID);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">{tc.loading}</div>;
  }

  if (!can("readInventory") && !can("readSupplier")) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
        <p>{tc.noAccess}</p>
        <DynamicLink href="/staff" className="underline">
          {tc.back}
        </DynamicLink>
      </div>
    );
  }

  return <InventoryWin open onOpenChange={(open) => !open && router.push("/staff")} restaurantId={restaurantID} permissions={permissions} />;
}

export default function StaffInventoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <StaffInventoryContent />
    </Suspense>
  );
}
