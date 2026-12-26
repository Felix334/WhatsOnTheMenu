"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import MessagesPanel from "./components/MessagesPanel";
import ReportsPanel from "./components/ReportsPanel";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

import { Menu, Users, Settings, Mail, Landmark, Plus, Calendar, Phone, MapPin, User, Store, HandCoinsIcon, Copy, Flag } from "lucide-react";

export default function AdminConsole() {
  /* ---------------- State ---------------- */

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [userList, setUserList] = useState([]);
  const [activePage, setActivePage] = useState("users");

  const { data: session, status } = useSession();

  const router = useRouter();
  const pathname = usePathname();

  const userID = session?.user?.id || "";
  const role = session?.user?.role || "";

  const authorizedUser = userID && role === "Admin";

  useEffect(() => {
    if (!userID) return;

    const params = new URLSearchParams(window.location.search);

    if (params.get("userID") !== userID) {
      params.set("userID", userID);
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [userID, pathname, router]);

  useEffect(() => {
    if (status !== "authenticated" || !authorizedUser) return;

    const fetchUsers = async () => {
      try {
        const resp = await fetch("/api/Admin/getData/getUserList", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ search }),
        });

        if (!resp.ok) throw new Error("Fetch failed");

        const json = await resp.json();

        setUserList(json.data || []);

        const map = {};

        (json.data || []).forEach((u) => {
          map[u.id] = u.role;
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchUsers();
  }, [status, search, authorizedUser]);

  if (status === "loading") return <div>Lade...</div>;
  if (!session) return <div>Bitte anmelden</div>;
  if (!authorizedUser) return <div>Keine Berechtigung</div>;

  /* ---------------- Helpers ---------------- */

  const filtered = userList.filter((u) => (filter === "all" || u.role === filter) && u.name?.toLowerCase().includes(search.toLowerCase()));

  /* ---------------- Render ---------------- */

  return (
    <div className="min-h-screen grid grid-cols-12 bg-slate-50">
      {/* Sidebar */}
      <aside className="col-span-2 hidden md:flex flex-col gap-4 p-4 border-r bg-white">
        <div className="text-xl font-semibold flex items-center gap-2">
          <Menu className="w-5 h-5" /> Admin
        </div>

        <nav className="flex flex-col gap-2">
          <Button variant="ghost" className="justify-start gap-2" onClick={() => setActivePage("users")}>
            <Users className="w-4 h-4" /> Users
          </Button>

          <Button variant="ghost" className="justify-start gap-2 flex flex-row items-center" onClick={() => setActivePage("abboRequests")}>
            <HandCoinsIcon className="w-4 h-4" />
            <span>Abbo-Upgrades</span>
          </Button>

          <Button variant="ghost" className="justify-start gap-2" onClick={() => setActivePage("settings")}>
            <Settings className="w-4 h-4" /> Settings
          </Button>

          <Button variant="ghost" className="justify-start gap-2" onClick={() => setActivePage("messages")}>
            <Mail className="w-4 h-4" /> Nachrichten
          </Button>

          <Button variant="ghost" className="justify-start gap-2" onClick={() => setActivePage("reports")}>
            <Flag className="w-4 h-4" /> Meldungen
          </Button>

          <Button variant="ghost" className="justify-start gap-2" onClick={() => setActivePage("finances")}>
            <Landmark className="w-4 h-4" /> Finanzen
          </Button>

          <Button variant="ghost" className="justify-start gap-2" onClick={() => setActivePage("supabase")}>
            <Landmark className="w-4 h-4" /> Supabase-Nutzung
          </Button>
        </nav>
      </aside>

      {/* Main */}
      <main className="col-span-12 md:col-span-10 p-4">
        {activePage === "users" && renderUsers()}
        {activePage === "settings" && renderSettings()}
        {activePage === "abboRequests" && renderAbboRequests()}
        {activePage === "messages" && renderMessages()}
        {activePage === "reports" && <ReportsPanel />}
        {activePage === "finances" && renderFinances()}
        {activePage === "supabase" && renderSupabaseUsage()}
      </main>
    </div>
  );

  /* ---------------- Pages ---------------- */

  function renderUsers() {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Admin Konsole</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            {
              label: "Insgesamt",
              value: userList.length,
            },
            {
              label: "Admins",
              value: userList.filter((u) => u.role === "Admin").length,
            },
            {
              label: "Owner",
              value: userList.filter((u) => u.role === "Owner").length,
            },
            {
              label: "User",
              value: userList.filter((u) => u.role === "User").length,
            },
          ].map((s) => (
            <Card key={s.label}>
              <CardHeader>
                <CardTitle className="text-sm">{s.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{s.value}</CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="flex flex-col md:flex-row gap-3">
            <CardTitle>Users</CardTitle>

            <div className="flex gap-3 ml-auto">
              <Input placeholder="Suchen..." value={search} onChange={(e) => setSearch(e.target.value)} />

              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle</SelectItem>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Owner">Owner</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                </SelectContent>
              </Select>
              <Button>
                <Plus className="w-4 h-4 mr-1" />
                New
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Benutzer</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rolle</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">UUID</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((u) => (
                    <TableRow key={u.id} className="group transition-colors hover:bg-muted/30">
                      {/* Name + Email */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{u.name?.charAt(0).toUpperCase()}</div>
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate font-medium leading-tight">{u.name}</span>
                            <div className="flex items-center gap-1">
                              <span className="truncate text-sm text-muted-foreground">{u.email}</span>
                              <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100" onClick={() => navigator.clipboard.writeText(u.email)}>
                                <Copy className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Rolle */}
                      <TableCell>
                        <Badge variant="outline" className="rounded-md px-2 py-0.5 text-xs font-medium capitalize">
                          {u.role?.toLowerCase()}
                        </Badge>
                      </TableCell>

                      {/* UUID */}
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground" title={u.id}>
                            {u.id.slice(0, 8)}…
                          </code>
                          <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100" onClick={() => navigator.clipboard.writeText(u.id)}>
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        {u.subscriptionStatus === "active" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-medium text-green-700 dark:text-green-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                            Aktiv
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
                            Inaktiv
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  function renderAbboRequests() {
    return <div>Abbo-Anfrage</div>;
  }

  function renderSettings() {
    return <div>Settings (coming soon)</div>;
  }

  function renderMessages() {
    return <MessagesPanel />;
  }

  function renderFinances() {
    return <div>Finanzen (coming soon)</div>;
  }
  function renderSupabaseUsage() {
    return <div>Supabase-Nutzung</div>;
  }
}

/*
-Name des Restaurants
-Postleitzahl
-Stadt
Straße
Hausnummer
Telefonnummmer
Öffnungszeiten
Kategorie
*/
