"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

// Auswahl-Format: { [roleId]: "" (dauerhaft) | "YYYY-MM-DDTHH:mm" (lokale Zeit) }

const pad = (n) => String(n).padStart(2, "0");
const toLocalInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

const endOfDay = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(23, 59, 0, 0);
  return toLocalInput(date);
};

export const isExpired = (assignment) => !!assignment.expiresAt && new Date(assignment.expiresAt) <= new Date();

/** Gespeicherte Zuweisungen → Auswahl; abgelaufene fallen dabei weg. */
export const selectionFromAssignments = (assignments) =>
  Object.fromEntries(
    (assignments ?? []).filter((a) => !isExpired(a)).map((a) => [a.roleId, a.expiresAt ? toLocalInput(new Date(a.expiresAt)) : ""])
  );

/** Auswahl → Format der API. */
export const assignmentsFromSelection = (selection) =>
  Object.entries(selection).map(([roleId, until]) => ({ roleId, expiresAt: until ? new Date(until).toISOString() : null }));

export function RoleAssignmentPicker({ roles, value, onChange, idPrefix }) {
  const set = (roleId, until) => onChange({ ...value, [roleId]: until });
  const toggle = (roleId, checked) => {
    if (checked) return set(roleId, "");
    const next = { ...value };
    delete next[roleId];
    onChange(next);
  };

  if (roles.length === 0) {
    return <p className="text-sm text-gray-500">Lege zuerst unter „Rollen“ eine Rolle an.</p>;
  }

  return (
    <ul className="space-y-2">
      {roles.map((role) => {
        const selected = role.id in value;
        const until = value[role.id];
        const id = `${idPrefix}-${role.id}`;
        return (
          <li key={role.id} className="rounded-lg border px-3 py-2 space-y-2">
            <div className="flex items-center gap-2">
              <Checkbox id={id} checked={selected} onCheckedChange={(checked) => toggle(role.id, checked === true)} />
              <label htmlFor={id} className="text-sm font-medium cursor-pointer">
                {role.name}
              </label>
            </div>
            {selected && (
              <div className="flex flex-wrap items-center gap-2 pl-6">
                <Button type="button" size="sm" variant={until ? "outline" : "default"} onClick={() => set(role.id, "")}>
                  Dauerhaft
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => set(role.id, endOfDay(0))}>
                  Heute
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => set(role.id, endOfDay(7))}>
                  7 Tage
                </Button>
                <Input
                  type="datetime-local"
                  aria-label={`${role.name} gültig bis`}
                  className="w-auto"
                  value={until}
                  min={toLocalInput(new Date())}
                  onChange={(e) => set(role.id, e.target.value)}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
