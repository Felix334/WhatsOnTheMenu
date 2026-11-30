"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail } from "lucide-react";
import { adminMailSchema, ADMIN_MAIL_LIMITS } from "@/lib/schemas/adminMail";
import { sendTestMail } from "./actions";
import { Copy } from "lucide-react";

const DEFAULT_MAIL = {
  to: "support@whatisonmymenu.com",
  subject: "Testmail",
  text: "Dies ist eine Testmail aus dem Admin-Dashboard.",
};

// Eigene Komponente, damit die Hooks nicht bedingt in AdminConsole laufen
export default function MessagesPanel() {
  const [form, setForm] = useState(DEFAULT_MAIL);
  const [status, setStatus] = useState(null); // { ok: boolean, message: string }
  const [isPending, startTransition] = useTransition();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);

    // Vorab im Client prüfen für schnelles Feedback — der Server prüft erneut
    const parsed = adminMailSchema.safeParse(form);
    if (!parsed.success) {
      setStatus({ ok: false, message: parsed.error.issues[0]?.message ?? "Ungültige Eingabe" });
      return;
    }

    startTransition(async () => {
      const result = await sendTestMail(parsed.data);
      setStatus(result.ok ? { ok: true, message: `Mail an ${parsed.data.to} gesendet` } : { ok: false, message: `Fehler: ${result.error}` });
    });
  }

  return (
    <div className="p-6">
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" /> E-Mail senden
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mail-to">Empfänger</Label>
              <Input id="mail-to" type="email" value={form.to} onChange={update("to")} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mail-subject">Betreff</Label>
              <Input id="mail-subject" value={form.subject} onChange={update("subject")} maxLength={ADMIN_MAIL_LIMITS.subject} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mail-text">Nachricht</Label>
              <Textarea id="mail-text" rows={8} value={form.text} onChange={update("text")} maxLength={ADMIN_MAIL_LIMITS.text} required />
              <p className="text-xs text-muted-foreground text-right">
                {form.text.length} / {ADMIN_MAIL_LIMITS.text}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={isPending}>
                {isPending ? "Sende …" : "Mail senden"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  setForm(DEFAULT_MAIL);
                  setStatus(null);
                }}
              >
                Zurücksetzen
              </Button>
            </div>

            {status && <p className={`text-sm ${status.ok ? "text-green-600" : "text-red-600"}`}>{status.message}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
