import { useState, type FormEvent } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Button, Input, PageHeader } from "../components/ui";
import type { OnboardingAnswers } from "../lib/types";
import { formatFcfa, PRIX_NUTRIKA } from "../lib/constants";

export function InscriptionScreen({ answers }: { answers: OnboardingAnswers }) {
  const { signIn } = useAuthActions();
  const saveProfile = useMutation(api.users.saveProfile);
  const [form, setForm] = useState({ nom: "", email: "", password: "", ville: "", promo: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.ville.trim()) {
      setError("Indique ta ville de résidence pour adapter ton plan.");
      return;
    }
    if (form.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await signIn("password", {
        flow: "signUp",
        email: form.email,
        password: form.password,
        name: form.nom,
      });
      // Save profile with promo code (payment comes next)
      await saveProfile({
        ...answers,
        nom: form.nom,
        ville: form.ville.trim(),
      });
    } catch (err: any) {
      const msg = err?.message ?? "";
      if (msg.includes("email")) setError("Un compte existe déjà avec cet e-mail. Connecte-toi plutôt.");
      else if (msg.includes("password")) setError("Le mot de passe doit contenir au moins 8 caractères.");
      else setError("Impossible de créer le compte. Vérifie tes informations.");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh pb-10 lg:mx-auto lg:max-w-[520px]">
      <PageHeader title="Crée ton compte" subtitle="Ton plan personnalisé t'attend !" />
      <div className="relative mx-5 mt-2 overflow-hidden rounded-card bg-surface p-4 shadow-soft">
        <div className="pointer-events-none flex flex-col gap-2 blur-[3px] opacity-70" aria-hidden="true">
          <div className="rounded-card bg-white p-3.5"><p className="text-[11.5px] font-semibold text-ink-secondary">☀️ Déjeuner · 40 min</p><p className="mt-1 text-[13.5px] font-bold text-ink">Riz au gras aux légumes du marché</p></div>
          <div className="rounded-card bg-white p-3.5"><p className="text-[11.5px] font-semibold text-ink-secondary">🌙 Dîner · 25 min</p><p className="mt-1 text-[13.5px] font-bold text-ink">Soupe légère de gombo au poisson fumé</p></div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-white/40">
          <span className="text-[22px]">🎉</span>
          <span className="text-[12px] font-semibold text-ink">Crée ton compte pour débloquer ton plan</span>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 flex flex-col gap-5 px-5">
        <div>
          <p className="mb-2.5 text-[13px] font-semibold text-ink">Crée ton compte</p>
          <div className="flex flex-col gap-3">
            <Input placeholder="Nom complet" value={form.nom} onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))} required autoComplete="name" />
            <Input type="email" placeholder="Adresse e-mail" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required autoComplete="email" />
            <Input type="password" placeholder="Mot de passe (8 caractères min.)" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required autoComplete="new-password" />
            <Input placeholder="Ville de résidence" value={form.ville} onChange={(e) => setForm((f) => ({ ...f, ville: e.target.value }))} required autoComplete="address-level2" />
          </div>
        </div>
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-ink-secondary">Code promo (optionnel)</p>
          <Input placeholder="Entrez votre code promo ici" value={form.promo} onChange={(e) => setForm((f) => ({ ...f, promo: e.target.value.toUpperCase() }))} className="text-[13px]" />
        </div>
        {error && <p className="-mt-2 text-center text-[12.5px] font-medium text-danger">{error}</p>}
        <Button type="submit" full disabled={busy}>{busy ? "Création de ton compte…" : "Créer mon compte"}</Button>
        <div className="rounded-card bg-gold/10 px-4 py-3 text-center">
          <p className="text-[13px] font-bold text-ink">Étape suivante : paiement de {formatFcfa(PRIX_NUTRIKA)}</p>
          <p className="mt-0.5 text-[12px] text-ink-secondary">Mixx by Yas · Moov Money · Wave · Carte bancaire</p>
        </div>
      </form>
    </div>
  );
}
