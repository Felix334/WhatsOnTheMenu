"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Von Gästen gemeldete Inhalte (Link "Inhalt melden" auf jeder Speisekarte)
export default function ReportsPanel() {
  const [reports, setReports] = useState(null);
  const [failed, setFailed] = useState(false);
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    fetch("/api/Admin/contentReports")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Fetch failed"))))
      .then((data) => setReports(data.reports))
      .catch(() => setFailed(true));
  }, []);

  const setHandled = async (id, handled) => {
    setPendingId(id);
    try {
      const res = await fetch("/api/Admin/contentReports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, handled }),
      });
      if (!res.ok) throw new Error("Update failed");
      const { report } = await res.json();
      setReports((prev) => prev.map((r) => (r.id === id ? report : r)));
    } catch {
      toast.error("Meldung konnte nicht geändert werden");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Meldungen</h1>
      {failed && <p className="text-sm text-red-700">Meldungen konnten nicht geladen werden.</p>}
      {!failed && !reports && <p className="text-sm text-muted-foreground">Lade...</p>}
      {reports?.length === 0 && <p className="text-sm text-muted-foreground">Keine Meldungen vorhanden.</p>}

      {reports?.map((r) => (
        <Card key={r.id}>
          <CardHeader className="flex flex-row flex-wrap items-center gap-3">
            <CardTitle className="text-base">{r.restaurantName}</CardTitle>
            <Badge variant={r.handledAt ? "outline" : "destructive"}>{r.handledAt ? "Erledigt" : "Offen"}</Badge>
            <span className="ml-auto text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleString("de-DE")}</span>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="whitespace-pre-wrap wrap-anywhere">{r.reason}</p>
            <p className="text-muted-foreground wrap-anywhere">
              Von: {r.reporterName || "ohne Namen"} · {r.reporterEmail || "ohne E-Mail"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <a href={`/UnserePartner/Restaurants/Menu/${encodeURIComponent(r.restaurantId)}`} target="_blank" rel="noopener noreferrer">
                  Karte öffnen
                </a>
              </Button>
              <Button size="sm" disabled={pendingId === r.id} onClick={() => setHandled(r.id, !r.handledAt)}>
                {r.handledAt ? "Wieder öffnen" : "Als erledigt markieren"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
