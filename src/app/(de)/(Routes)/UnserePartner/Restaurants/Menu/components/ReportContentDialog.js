"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contentReportSchema, REPORT_LIMITS } from "@/lib/schemas/contentReport";

// Meldeweg für rechtswidrige Inhalte (Art. 16 DSA). Wird von MenuFooter erst
// beim Anklicken nachgeladen, damit die Speisekarte selbst schlank bleibt.
// t = Abschnitt "report" aus guestMenu.de.js / guestMenu.en.js
export default function ReportContentDialog({ restaurantId, t, open, onOpenChange }) {
  const [goodFaith, setGoodFaith] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | invalid | failed

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = contentReportSchema.safeParse({
      ...Object.fromEntries(new FormData(e.currentTarget)),
      restaurantId,
      goodFaith,
    });
    if (!parsed.success) {
      setStatus("invalid");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/restaurant/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{status === "sent" ? t.sentTitle : t.title}</DialogTitle>
          <DialogDescription>{status === "sent" ? t.sentText : t.description}</DialogDescription>
        </DialogHeader>

        {status === "sent" ? (
          <Button onClick={() => onOpenChange(false)}>{t.close}</Button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="report-reason">{t.reason} *</Label>
              <Textarea id="report-reason" name="reason" required minLength={REPORT_LIMITS.reasonMin} maxLength={REPORT_LIMITS.reason} placeholder={t.reasonPlaceholder} className="min-h-28" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-name">{t.name}</Label>
              <Input id="report-name" name="name" autoComplete="name" maxLength={REPORT_LIMITS.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-email">{t.email}</Label>
              <Input id="report-email" name="email" type="email" autoComplete="email" maxLength={REPORT_LIMITS.email} />
              <p className="text-xs text-gray-500">{t.contactHint}</p>
            </div>

            {/* Honeypot gegen Bots */}
            <div className="hidden" aria-hidden="true">
              <input name="company" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="flex items-start gap-3">
              <Checkbox id="report-good-faith" checked={goodFaith} onCheckedChange={(v) => setGoodFaith(v === true)} className="mt-0.5" />
              <Label htmlFor="report-good-faith" className="text-xs font-normal leading-relaxed text-gray-600">
                {t.goodFaith} *
              </Label>
            </div>

            {(status === "invalid" || status === "failed") && (
              <p role="alert" className="text-sm text-red-700">
                {status === "invalid" ? t.invalid : t.failed}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={!goodFaith || status === "sending"}>
              {status === "sending" ? t.sending : t.submit}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
