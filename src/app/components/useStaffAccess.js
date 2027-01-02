"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

/**
 * Aktuelle Rechte des eingeloggten Nutzers — nur, um Schaltflächen ein- und
 * auszublenden. Verbindlich prüft jede API-Route selbst (getStaffAccess).
 */
export function useStaffAccess(restaurantID) {
  const { status } = useSession();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/staff/access")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setRestaurants(data.restaurants ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [status]);

  const permissions = restaurants.find((entry) => entry.restaurantId === restaurantID)?.permissions;
  const can = useCallback((permission) => permissions?.includes(permission) ?? false, [permissions]);

  return { restaurants, permissions, can, loading, error };
}
