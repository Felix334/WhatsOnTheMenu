"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_TEMPLATES, STAFF_PERMISSION_GROUPS, STAFF_PERMISSIONS, dependentPermissions, withRequiredPermissions } from "@/lib/schemas/staffRole";

function RoleDialog({ initial, onClose, onSaved }) {
  const [name, setName] = useState(initial.name);
  const [permissions, setPermissions] = useState(initial.permissions);
  const [saving, setSaving] = useState(false);

  const add = (keys) => setPermissions((prev) => withRequiredPermissions([...prev, ...keys]));
  const remove = (keys) => setPermissions((prev) => prev.filter((key) => !keys.includes(key)));

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(initial.id ? `/api/restaurant/roles/${initial.id}` : "/api/restaurant/roles", {
        method: initial.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, permissions }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Fehler beim Speichern");
      toast.success("Rolle gespeichert");
      onSaved(data.role);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial.id ? "Rolle bearbeiten" : "Neue Rolle"}</DialogTitle>
          <DialogDescription>
            {initial.id ? "Änderungen gelten sofort für alle Mitarbeiter mit dieser Rolle." : "Wähle einzeln aus, was diese Rolle darf."}
          </DialogDescription>
        </DialogHeader>

        {!initial.id && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500">Vorlage:</span>
            {ROLE_TEMPLATES.map((template) => (
              <Button
                key={template.key}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setName(template.name);
                  setPermissions(template.permissions);
                }}
              >
                {template.name}
              </Button>
            ))}
          </div>
        )}

        <div>
          <Label htmlFor="role-name">Name</Label>
          <Input id="role-name" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="z. B. Schichtleitung" className="mt-1" />
        </div>

        {STAFF_PERMISSION_GROUPS.map((group) => {
          const keys = group.permissions.map((p) => p.key);
          const all = keys.every((key) => permissions.includes(key));
          return (
            <fieldset key={group.key} className="rounded-lg border px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold">{group.name}</span>
                <Button type="button" size="sm" variant="ghost" onClick={() => (all ? remove(keys) : add(keys))}>
                  {all ? "Keine" : "Alle"}
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {group.permissions.map((permission) => (
                  <label key={permission.key} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={permissions.includes(permission.key)}
                      onCheckedChange={(checked) => (checked === true ? add([permission.key]) : remove(dependentPermissions(permission.key)))}
                    />
                    {permission.name}
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Abbrechen
          </Button>
          <Button onClick={save} disabled={saving || !name.trim() || permissions.length === 0}>
            {saving ? "Speichert…" : "Speichern"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RolesCard({ roles, onSaved, onDeleted }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async () => {
    const role = deleting;
    setDeleting(null);
    const res = await fetch(`/api/restaurant/roles/${role.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Rolle gelöscht");
      onDeleted(role.id);
    } else {
      toast.error("Fehler beim Löschen");
    }
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold">Rollen</h2>
        <p className="text-sm text-gray-500">Lege eigene Rollen an und bestimme einzeln, was sie dürfen. Zuweisen kannst du sie dauerhaft oder befristet.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {roles.map((role) => (
          <div key={role.id} className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{role.name}</p>
              <p className="text-xs text-gray-500">
                {role.permissions.length} von {STAFF_PERMISSIONS.length} Rechten
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="outline" onClick={() => setEditing(role)}>
                Bearbeiten
              </Button>
              <Button size="sm" variant="outline" className="text-red-600" onClick={() => setDeleting(role)}>
                Löschen
              </Button>
            </div>
          </div>
        ))}
        {roles.length === 0 && <p className="text-sm text-gray-400">Noch keine eigenen Rollen.</p>}
        <Button onClick={() => setEditing({ name: "", permissions: [] })}>Neue Rolle</Button>
      </CardContent>

      {editing && (
        <RoleDialog
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={(role) => {
            setEditing(null);
            onSaved(role);
          }}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Rolle „${deleting?.name ?? ""}“ löschen?`}
        description="Alle Mitarbeiter mit dieser Rolle verlieren die zugehörigen Rechte sofort."
        confirmLabel="Löschen"
        onConfirm={handleDelete}
      />
    </Card>
  );
}
