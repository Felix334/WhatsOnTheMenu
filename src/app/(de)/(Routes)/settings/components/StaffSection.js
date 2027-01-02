"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { toast } from "sonner";
import { TIER_LABELS } from "@/lib/tierLabels";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RoleAssignmentPicker, assignmentsFromSelection, isExpired, selectionFromAssignments } from "./RoleAssignmentPicker";
import { RolesCard } from "./RolesCard";

const LEGACY_ROLE_LABELS = { manager: "Manager", waiter: "Kellner", kitchen: "Küchenleitung" };

const formatUntil = (value) => new Date(value).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });

// ─── Mitarbeiter-Karte ────────────────────────────────────────────────────────
function StaffCard({ entry, roles, onEditRoles, onRemove }) {
  const assignments = entry.roleAssignments ?? [];
  const badge = "inline-block text-xs font-medium px-2 py-0.5 rounded-full border";

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-4 py-3 ${entry.approved ? "bg-white" : "bg-amber-50 border-amber-200"}`}>
      <div className="space-y-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{entry.user?.name ?? "—"}</p>
        <p className="text-xs text-gray-500 truncate">{entry.email}</p>
        <div className="flex flex-wrap gap-1">
          {entry.role && <span className={`${badge} bg-gray-100 text-gray-700 border-gray-200`}>{LEGACY_ROLE_LABELS[entry.role]} (Standardrolle)</span>}
          {assignments.map((assignment) => {
            const expired = isExpired(assignment);
            return (
              <span key={assignment.roleId} className={`${badge} ${expired ? "bg-gray-50 text-gray-400 border-gray-200" : "bg-blue-100 text-blue-800 border-blue-200"}`}>
                {roles.find((role) => role.id === assignment.roleId)?.name ?? "Rolle"}
                {assignment.expiresAt && (expired ? " · abgelaufen" : ` · bis ${formatUntil(assignment.expiresAt)}`)}
              </span>
            );
          })}
          {!entry.role && assignments.length === 0 && <span className="text-xs text-gray-400">Keine Rolle — kein Zugriff</span>}
        </div>
      </div>
      <div className="flex flex-wrap sm:justify-end gap-2 shrink-0">
        {/* Die Zustimmung trifft der eingeladene Mitarbeiter selbst – der Owner kann nicht mehr im Namen des Users genehmigen. */}
        {!entry.approved && <span className="text-xs text-amber-600 font-medium self-center">Wartet auf Zustimmung</span>}
        <Button size="sm" variant="outline" onClick={() => onEditRoles(entry)}>
          Rollen
        </Button>
        <Button size="sm" variant="outline" onClick={() => onRemove(entry.id)}>
          Entfernen
        </Button>
      </div>
    </div>
  );
}

// ─── Rollen eines Mitarbeiters ────────────────────────────────────────────────
function AssignRolesDialog({ entry, roles, onClose, onSaved }) {
  const [selection, setSelection] = useState(() => selectionFromAssignments(entry.roleAssignments));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/restaurant/staff/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignments: assignmentsFromSelection(selection) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Fehler beim Speichern");
      toast.success("Rollen gespeichert");
      onSaved(data.staff);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Rollen von {entry.user?.name ?? entry.email}</DialogTitle>
          <DialogDescription>
            Mehrere Rollen ergänzen sich. Befristete Rollen enden automatisch.
            {entry.role && ` Beim Speichern ersetzt deine Auswahl die Standardrolle „${LEGACY_ROLE_LABELS[entry.role]}“.`}
          </DialogDescription>
        </DialogHeader>
        <RoleAssignmentPicker roles={roles} value={selection} onChange={setSelection} idPrefix="assign" />
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Abbrechen
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? "Speichert…" : "Speichern"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Mitarbeiter-Verwaltung ───────────────────────────────────────────────────
export function StaffSection() {
  const { data: session } = useSession();
  const [staff, setStaff] = useState([]);
  const [roles, setRoles] = useState([]);
  const [email, setEmail] = useState("");
  const [selection, setSelection] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const [staffRes, rolesRes] = await Promise.all([fetch("/api/restaurant/staff"), fetch("/api/restaurant/roles")]);
      if (!staffRes.ok || !rolesRes.ok) throw new Error();
      setStaff((await staffRes.json()).staff ?? []);
      setRoles((await rolesRes.json()).roles ?? []);
    } catch {
      toast.error("Mitarbeiter konnten nicht geladen werden");
    } finally {
      setFetching(false);
    }
  }, []);

  const isPremium = session?.user?.subscription === "Professional";

  useEffect(() => {
    if (isPremium) load();
  }, [isPremium, load]);

  const handleAdd = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/restaurant/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), assignments: assignmentsFromSelection(selection) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Fehler beim Hinzufügen");
      setStaff((prev) => [data.staff, ...prev]);
      setEmail("");
      setSelection({});
      toast.success("Mitarbeiter hinzugefügt");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    const res = await fetch(`/api/restaurant/staff/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStaff((prev) => prev.filter((s) => s.id !== id));
      toast.success("Mitarbeiter entfernt");
    } else {
      toast.error("Fehler beim Entfernen");
    }
  };

  const handleRoleSaved = (role) => setRoles((prev) => (prev.some((r) => r.id === role.id) ? prev.map((r) => (r.id === role.id ? role : r)) : [...prev, role]));

  const handleRoleDeleted = (roleId) => {
    setRoles((prev) => prev.filter((r) => r.id !== roleId));
    setStaff((prev) => prev.map((s) => ({ ...s, roleAssignments: s.roleAssignments.filter((a) => a.roleId !== roleId) })));
    setSelection((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== roleId)));
  };

  // Nur Anzeige — die verbindliche Prüfung steht in den API-Routen.
  if (!isPremium) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Mitarbeiter</h2>
          <p className="text-sm text-gray-500">
            Die Personalverwaltung mit Rollen gibt es im {TIER_LABELS.Professional}-Tarif.{" "}
            <Link href="/de/pricing" className="underline font-medium">
              Tarife ansehen
            </Link>
          </p>
        </CardHeader>
      </Card>
    );
  }

  if (fetching) return <p className="text-sm text-gray-400">Lädt…</p>;

  const groups = [
    { label: "Ausstehend", color: "text-amber-700", entries: staff.filter((s) => !s.approved) },
    { label: "Aktiv", color: "text-gray-500", entries: staff.filter((s) => s.approved) },
  ];

  return (
    <div className="space-y-6">
      <RolesCard roles={roles} onSaved={handleRoleSaved} onDeleted={handleRoleDeleted} />

      {/* Neuen Mitarbeiter hinzufügen */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Mitarbeiter hinzufügen</h2>
          <p className="text-sm text-gray-500">
            Der Mitarbeiter registriert sich mit dieser E-Mail-Adresse und muss die Einladung anschließend selbst bestätigen. Erst danach ist der Zugang aktiv.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label htmlFor="staff-email">E-Mail-Adresse</Label>
            <Input
              id="staff-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="mitarbeiter@beispiel.de"
              className="mt-1"
            />
          </div>
          <div className="space-y-2">
            <Label>Rollen</Label>
            <RoleAssignmentPicker roles={roles} value={selection} onChange={setSelection} idPrefix="invite" />
          </div>
          <Button onClick={handleAdd} disabled={loading || !email.trim()}>
            {loading ? "Wird hinzugefügt…" : "Hinzufügen"}
          </Button>
        </CardContent>
      </Card>

      {groups.map(
        (group) =>
          group.entries.length > 0 && (
            <div key={group.label} className="space-y-2">
              <h3 className={`text-sm font-semibold uppercase tracking-wide ${group.color}`}>
                {group.label} ({group.entries.length})
              </h3>
              {group.entries.map((s) => (
                <StaffCard key={s.id} entry={s} roles={roles} onEditRoles={setEditing} onRemove={handleRemove} />
              ))}
            </div>
          )
      )}

      {staff.length === 0 && <p className="text-sm text-gray-400 text-center py-8">Noch keine Mitarbeiter hinzugefügt.</p>}

      {editing && (
        <AssignRolesDialog
          entry={editing}
          roles={roles}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setStaff((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
