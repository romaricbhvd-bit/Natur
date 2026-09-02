import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { AdminStatCard, Button, Input, MiniBarChart, Sheet } from "../components/ui";
import { NOTIF_CATEGORIES, formatFcfa, type NotifCategorieId } from "../lib/constants";

const ADMIN_TABS = [
  { id: "dashboard", label: "Tableau de bord", icon: "📊" },
  { id: "utilisateurs", label: "Utilisateurs", icon: "👥" },
  { id: "paiements", label: "Paiements", icon: "💰" },
  { id: "notifications", label: "Notifications", icon: "🔔" },
] as const;

export function AdminScreen({ go }: { go: (s: string) => void }) {
  const [tab, setTab] = useState<(typeof ADMIN_TABS)[number]["id"]>("dashboard");
  return (
    <div className="min-h-dvh bg-admin-bg">
      <div className="flex flex-col lg:flex-row">
        <aside className="flex items-center justify-between border-b border-admin-line bg-white px-4 py-3 lg:block lg:w-60 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <button onClick={() => go("dashboard")} className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[15px]">🌿</div>
            <span className="text-[15px] font-bold text-primary">Nutrika Admin</span>
          </button>
          <nav className="hidden lg:mt-8 lg:flex lg:flex-col lg:gap-1">
            {ADMIN_TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={"tap-scale flex items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-[13.5px] font-semibold " + (tab === t.id ? "bg-primary/10 text-primary" : "text-ink-secondary")}>
                <span>{t.icon}</span>{t.label}
              </button>
            ))}
            <button onClick={() => go("dashboard")} className="tap-scale mt-4 flex items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-[13.5px] font-semibold text-ink-secondary">↩ Quitter l'admin</button>
          </nav>
          <button onClick={() => go("dashboard")} className="tap-scale rounded-full bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink-secondary lg:hidden">Quitter</button>
        </aside>
        <div className="flex-1">
          <div className="flex gap-1.5 overflow-x-auto border-b border-admin-line bg-white px-3 py-2.5 lg:hidden">
            {ADMIN_TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={"tap-scale shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold " + (tab === t.id ? "bg-primary text-white" : "bg-surface text-ink-secondary")}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
          <AdminSection tab={tab} go={go} />
        </div>
      </div>
    </div>
  );
}

function AdminSection({ tab, go }: { tab: string; go: (s: string) => void }) {
  const stats = useQuery(api.admin.stats);
  const users = useQuery(api.admin.users);
  const notifications = useQuery(api.admin.notifications);

  if (stats === undefined || users === undefined || notifications === undefined) {
    return <div className="flex items-center justify-center p-16 text-[13px] text-ink-secondary">Chargement des données…</div>;
  }
  if (stats === null) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-2xl">🔒</div>
        <p className="text-[14px] font-semibold text-admin-ink">Accès réservé aux administrateurs</p>
        <Button variant="outline" onClick={() => go("dashboard")}>Retour à l'accueil</Button>
      </div>
    );
  }

  return (
    <div className="fade-in flex-1 p-5 lg:p-8" key={tab}>
      {tab === "dashboard" && (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[20px] font-bold text-admin-ink">Tableau de bord</h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-secondary"><span className="live-dot" /> Données en temps réel · {stats.activeUsers} comptes actifs</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AdminStatCard label="Utilisateurs" value={stats.totalUsers.toLocaleString("fr-FR")} sub={stats.activeUsers + " actifs"} icon="👥" />
            <AdminStatCard label="Nouveaux (7 jours)" value={stats.newThisWeek} sub="nouveaux comptes" icon="✨" />
            <AdminStatCard label="Plans définis" value={stats.totalMenus.toLocaleString("fr-FR")} sub="au total" icon="🍲" />
            <AdminStatCard label="Taux de rétention" value={stats.retention + "%"} sub="comptes actifs" icon="🎯" />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-card border border-admin-line bg-white p-4">
              <p className="text-[13px] font-semibold text-admin-ink">Nouvelles inscriptions</p>
              <p className="text-[11.5px] text-ink-secondary">14 dernières semaines</p>
              <div className="mt-3"><MiniBarChart data={stats.signupsByWeek} /></div>
            </div>
            <div className="rounded-card border border-admin-line bg-white p-4">
              <p className="text-[13px] font-semibold text-admin-ink">Plans définis</p>
              <p className="text-[11.5px] text-ink-secondary">14 dernières semaines</p>
              <div className="mt-3"><MiniBarChart data={stats.menusByWeek} color="#C8922A" /></div>
            </div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-card border border-admin-line bg-white p-4">
              <p className="mb-3 text-[13px] font-semibold text-admin-ink">Dernières utilisatrices</p>
              <div className="flex flex-col divide-y divide-admin-line">
                {stats.recentUsers.length === 0 && <p className="py-2.5 text-[12.5px] text-ink-secondary">Aucune inscription pour le moment.</p>}
                {stats.recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-[13px] font-semibold text-admin-ink">{u.nom}</p>
                      <p className="text-[11.5px] text-ink-secondary">{u.ville} · inscrite le {u.inscription}</p>
                    </div>
                    <span className={"rounded-full px-2.5 py-1 text-[10.5px] font-semibold " + (u.statut === "actif" ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>{u.statut === "actif" ? "Actif" : "Désactivé"}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-card border border-admin-line bg-white p-4">
              <p className="mb-3 text-[13px] font-semibold text-admin-ink">Répartition des objectifs</p>
              <div className="flex flex-col gap-2.5">
                {(["perte", "prise", "maintien"] as const).map((obj) => {
                  const label = obj === "perte" ? "🔥 Perte de poids" : obj === "prise" ? "💪 Prise de poids" : "⚖️ Maintien";
                  const count = stats.objectifs[obj];
                  const total = Math.max(stats.totalUsers, 1);
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={obj}>
                      <div className="flex justify-between text-[12px]"><span className="font-medium text-admin-ink">{label}</span><span className="text-ink-secondary">{count} · {pct}%</span></div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-track"><div className="h-full rounded-full bg-primary" style={{ width: pct + "%" }} /></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "utilisateurs" && <AdminUsers users={users} />}

      {tab === "paiements" && <AdminPayments />}

      {tab === "notifications" && <AdminNotifPanel history={notifications} />}
    </div>
  );
}

/* ---------------- Payments & Promo Codes Panel ---------------- */

function AdminPayments() {
  const revenue = useQuery(api.payments.revenueStats);
  const promoCodes = useQuery(api.payments.listPromoCodes);
  const createPromoCode = useMutation(api.payments.createPromoCode);
  const togglePromoCode = useMutation(api.payments.togglePromoCode);

  const [newCode, setNewCode] = useState("");
  const [newRemise, setNewRemise] = useState(100);
  const [newMaxUses, setNewMaxUses] = useState(10);
  const [promoNotice, setPromoNotice] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  async function handleCreatePromo(e: FormEvent) {
    e.preventDefault();
    if (!newCode.trim()) return;
    setCreating(true);
    setPromoNotice(null);
    try {
      await createPromoCode({ code: newCode.trim(), remise_pct: newRemise, max_uses: newMaxUses });
      setPromoNotice("Code promo créé ✓");
      setNewCode("");
    } catch (err: any) {
      setPromoNotice(err.message || "Erreur");
    } finally {
      setCreating(false);
    }
  }

  if (revenue === undefined || promoCodes === undefined) {
    return <div className="flex items-center justify-center p-16 text-[13px] text-ink-secondary">Chargement des données de paiement…</div>;
  }
  if (revenue === null) {
    return <div className="flex items-center justify-center p-16 text-[13px] text-ink-secondary">Accès non autorisé.</div>;
  }

  return (
    <div>
      <h1 className="text-[20px] font-bold text-admin-ink">Paiements & Revenus</h1>
      <p className="mt-0.5 text-[12.5px] text-ink-secondary">Suivi des paiements et gestion des codes promo</p>

      {/* Revenue stats */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard label="Revenu total" value={formatFcfa(revenue.totalRevenue)} sub={`${revenue.totalTransactions} transactions`} icon="💰" />
        <AdminStatCard label="MRR" value={formatFcfa(revenue.mrr)} sub="revenu mensuel" icon="📈" />
        <AdminStatCard label="ARR" value={formatFcfa(revenue.arr)} sub="revenu annuel" icon="📊" />
        <AdminStatCard label="Transactions" value={String(revenue.totalTransactions)} sub="paiements réussis" icon="✅" />
      </div>

      {/* Revenue chart */}
      <div className="mt-4 rounded-card border border-admin-line bg-white p-4">
        <p className="text-[13px] font-semibold text-admin-ink">Revenus hebdomadaires</p>
        <p className="text-[11.5px] text-ink-secondary">14 dernières semaines</p>
        <div className="mt-3"><MiniBarChart data={revenue.revenueByWeek} color="#C8922A" /></div>
      </div>

      {/* Promo codes */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[360px_1fr]">
        <form onSubmit={handleCreatePromo} className="flex flex-col gap-3 rounded-card border border-admin-line bg-white p-4">
          <p className="text-[13px] font-semibold text-admin-ink">Créer un code promo</p>
          <Input placeholder="Code (ex: NUTRIKA2026)" value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} />
          <div>
            <p className="mb-1 text-[12px] font-semibold text-admin-ink">Remise : {newRemise}%</p>
            <input type="range" min="10" max="100" step="10" value={newRemise} onChange={(e) => setNewRemise(Number(e.target.value))}
              className="range-slider w-full" style={{ background: "linear-gradient(to right, #1A6B3C " + ((newRemise - 10) / 90 * 100) + "%, #EAEAEA " + ((newRemise - 10) / 90 * 100) + "%" }} />
          </div>
          <div>
            <p className="mb-1 text-[12px] font-semibold text-admin-ink">Utilisations max : {newMaxUses}</p>
            <input type="range" min="1" max="100" step="1" value={newMaxUses} onChange={(e) => setNewMaxUses(Number(e.target.value))}
              className="range-slider w-full" style={{ background: "linear-gradient(to right, #C8922A " + ((newMaxUses - 1) / 99 * 100) + "%, #EAEAEA " + ((newMaxUses - 1) / 99 * 100) + "%" }} />
          </div>
          <Button type="submit" full className="mt-1" disabled={creating}>{creating ? "Création…" : "Créer le code"}</Button>
          {promoNotice && <p className="text-center text-[12px] font-semibold text-success">{promoNotice}</p>}
        </form>

        <div className="rounded-card border border-admin-line bg-white p-4">
          <p className="mb-3 text-[13px] font-semibold text-admin-ink">Codes promo ({promoCodes.length})</p>
          <div className="flex flex-col divide-y divide-admin-line">
            {promoCodes.length === 0 && <p className="py-3 text-[12.5px] text-ink-secondary">Aucun code promo créé.</p>}
            {promoCodes.map((c) => (
              <div key={c._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13px] font-bold text-admin-ink font-mono">{c.code}</p>
                  <p className="text-[11.5px] text-ink-secondary">{c.remise_pct}% de remise · {c.uses}/{c.max_uses} utilisés</p>
                </div>
                <button onClick={() => togglePromoCode({ codeId: c._id, actif: !c.actif })}
                  className={"tap-scale rounded-full border px-3 py-1.5 text-[11.5px] font-semibold " + (c.actif ? "border-success text-success" : "border-danger text-danger")}>
                  {c.actif ? "Actif" : "Inactif"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Users Panel ---------------- */

function AdminUsers({ users }: { users: NonNullable<ReturnType<typeof useQuery<typeof api.admin['users']>>> }) {
  const setUserStatus = useMutation(api.admin.setUserStatus);
  const setUserRole = useMutation(api.admin.setUserRole);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = users.filter(
    (u) => u.nom.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase()),
  );
  const activeUsers = users.filter((u) => u.statut === "actif").length;

  async function toggleStatus(userId: Id<"users">, statut: "actif" | "desactive") {
    setBusy(userId);
    try { await setUserStatus({ userId, statut }); } finally { setBusy(null); }
  }
  async function toggleRole(userId: Id<"users">, role: "utilisateur" | "admin") {
    setBusy(userId);
    try { await setUserRole({ userId, role }); } catch { /* cannot change own role */ } finally { setBusy(null); }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-admin-ink">Utilisateurs</h1>
          <p className="mt-0.5 text-[12.5px] text-ink-secondary">{users.length} comptes · {activeUsers} actifs</p>
        </div>
        <Input placeholder="Rechercher un utilisateur…" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-[240px]" />
      </div>
      <div className="overflow-x-auto rounded-card border border-admin-line bg-white">
        <table className="w-full min-w-[720px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-admin-line text-[11.5px] uppercase tracking-wide text-ink-secondary">
              <th className="px-4 py-3">Nom</th><th className="px-4 py-3">Ville</th><th className="px-4 py-3">Plans définis</th>
              <th className="px-4 py-3">Profil</th><th className="px-4 py-3">Payé</th><th className="px-4 py-3">Rôle</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-line">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3"><p className="font-semibold text-admin-ink">{u.nom}</p><p className="text-[11.5px] text-ink-secondary">{u.email}</p></td>
                <td className="px-4 py-3 text-ink-secondary">{u.ville}</td>
                <td className="px-4 py-3 text-ink-secondary">{u.menus_generes}</td>
                <td className="px-4 py-3 text-ink-secondary">{u.type_profil === "sportif_encadre" ? "🏋️ Sportif" : "⏰ Temps"}</td>
                <td className="px-4 py-3"><span className={"rounded-full px-2.5 py-1 text-[11px] font-semibold " + (u.paye ? "bg-success/10 text-success" : "bg-gold/10 text-gold")}>{u.paye ? "✓ Payé" : "En attente"}</span></td>
                <td className="px-4 py-3"><span className={"rounded-full px-2.5 py-1 text-[11px] font-semibold " + (u.role === "admin" ? "bg-gold/15 text-gold" : "bg-black/5 text-ink-secondary")}>{u.role === "admin" ? "Administrateur" : "Utilisateur"}</span></td>
                <td className="px-4 py-3"><span className={"rounded-full px-2.5 py-1 text-[11px] font-semibold " + (u.statut === "actif" ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>{u.statut === "actif" ? "Actif" : "Désactivé"}</span></td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button disabled={busy === u.id} onClick={() => toggleStatus(u.userId, u.statut === "actif" ? "desactive" : "actif")} className={"tap-scale rounded-full border px-3 py-1.5 text-[11.5px] font-semibold " + (u.statut === "actif" ? "border-danger text-danger" : "border-success text-success")}>
                      {u.statut === "actif" ? "Désactiver" : "Réactiver"}
                    </button>
                    <button disabled={busy === u.id} onClick={() => toggleRole(u.userId, u.role === "admin" ? "utilisateur" : "admin")} className="tap-scale rounded-full border border-admin-line px-3 py-1.5 text-[11.5px] font-semibold text-ink-secondary">
                      {u.role === "admin" ? "Retirer l'admin" : "Faire admin"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-[12.5px] text-ink-secondary">Aucun résultat pour « {query} »</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Notifications Panel ---------------- */

function AdminNotifPanel({ history }: { history: { id: string; titre: string; message: string; categorie: NotifCategorieId; date: string; envoyes: number }[] }) {
  const sendNotification = useAction(api.admin.sendNotification);
  const [titre, setTitre] = useState("");
  const [message, setMessage] = useState("");
  const [categorie, setCategorie] = useState<NotifCategorieId>("tous");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!titre.trim() || sending) return;
    setSending(true);
    setNotice(null);
    try {
      const res = await sendNotification({ titre, message, categorie });
      setNotice({ ok: true, text: `Notification envoyée à ${res.envoyes} destinataires ✓` });
      setTitre("");
      setMessage("");
    } catch (err: any) {
      setNotice({ ok: false, text: err?.message ?? "Envoi impossible." });
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <h1 className="text-[20px] font-bold text-admin-ink">Notifications</h1>
      <p className="mt-0.5 text-[12.5px] text-ink-secondary">Envoie une notification par e-mail à un segment précis d'utilisatrices.</p>
      <div className="mt-5 grid gap-5 lg:grid-cols-[360px_1fr]">
        <form onSubmit={send} className="flex flex-col gap-3 rounded-card border border-admin-line bg-white p-4">
          <p className="text-[13px] font-semibold text-admin-ink">Nouvelle notification</p>
          <Input placeholder="Titre de la notification" value={titre} onChange={(e) => setTitre(e.target.value)} />
          <textarea placeholder="Message (optionnel)" value={message} onChange={(e) => setMessage(e.target.value)} rows={3}
            className="w-full rounded-input border border-black/10 bg-white px-4 py-3 text-[14px] text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none" />
          <p className="mt-1 text-[12px] font-semibold text-admin-ink">Destinataires</p>
          <div className="flex flex-col gap-1.5">
            {NOTIF_CATEGORIES.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-[13px] text-ink-secondary">
                <input type="radio" name="cat" checked={categorie === c.id} onChange={() => setCategorie(c.id)} className="accent-[#1A6B3C]" /> {c.label}
              </label>
            ))}
          </div>
          <Button type="submit" full className="mt-1" disabled={sending}>{sending ? "Envoi en cours…" : "Envoyer la notification"}</Button>
          {notice && <p className={"text-center text-[12.5px] font-semibold " + (notice.ok ? "text-success" : "text-danger")}>{notice.text}</p>}
        </form>
        <div className="rounded-card border border-admin-line bg-white p-4">
          <p className="mb-3 text-[13px] font-semibold text-admin-ink">Historique des envois</p>
          <div className="flex flex-col divide-y divide-admin-line">
            {history.length === 0 && <p className="py-3 text-[12.5px] text-ink-secondary">Aucune notification envoyée pour le moment.</p>}
            {history.map((n) => (
              <div key={n.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13px] font-semibold text-admin-ink">{n.titre}</p>
                  <p className="text-[11.5px] text-ink-secondary">{NOTIF_CATEGORIES.find((c) => c.id === n.categorie)?.label} · {n.date}</p>
                </div>
                <span className="text-[12px] font-semibold text-ink-secondary">{n.envoyes} envois</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminBar({ go }: { go: (s: string) => void }) {
  return (
    <div className="sticky top-0 z-40 flex items-center justify-between bg-admin-ink px-5 py-2.5 text-white">
      <span className="flex items-center gap-1.5 text-[12px] font-semibold"><span className="live-dot" /> Connecté en tant qu'admin</span>
      <button onClick={() => go("admin")} className="tap-scale rounded-full bg-white/15 px-3.5 py-1.5 text-[12px] font-semibold">🛠 Panneau admin</button>
    </div>
  );
}
