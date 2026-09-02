import { useState, type FormEvent } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Button, Input, Logo } from "../components/ui";

export function LoginScreen({ go }: { go: (s: string) => void }) {
  const { signIn } = useAuthActions();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn("password", { flow: "signIn", email, password });
      // The auth state flips and App navigates to the dashboard.
    } catch (err: any) {
      setError(err?.message === "InvalidPassword" ? "Mot de passe incorrect." : "Connexion impossible : vérifie ton e-mail et ton mot de passe.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col justify-between px-6 pb-8 pt-14 lg:mx-auto lg:max-w-[420px]">
      <div>
        <button onClick={() => go("landing")} className="anim-in mb-2 text-[13px] font-semibold text-ink-secondary">← Retour au site</button>
        <div className="anim-in"><Logo size="lg" /></div>
        <p className="anim-in mt-3 text-center text-[14px] text-ink-secondary" style={{ animationDelay: "0.07s" }}>Manger local. Vivre mieux.</p>
        <form onSubmit={submit} className="mt-10 flex flex-col gap-4">
          <div className="anim-in" style={{ animationDelay: "0.14s" }}>
            <Input type="email" placeholder="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="anim-in relative" style={{ animationDelay: "0.21s" }}>
            <Input type={show ? "text" : "password"} placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required className="pr-11" autoComplete="current-password" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-secondary">{show ? "🙈" : "👁"}</button>
          </div>
          <div className="anim-in text-right" style={{ animationDelay: "0.28s" }}>
            <button type="button" onClick={() => go("forgot")} className="text-[13px] font-medium text-primary">Mot de passe oublié ?</button>
          </div>
          {error && <p className="anim-in text-center text-[12.5px] font-medium text-danger">{error}</p>}
          <div className="anim-in" style={{ animationDelay: "0.35s" }}>
            <Button type="submit" full disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</Button>
          </div>
        </form>
        <div className="anim-in my-6 flex items-center gap-3" style={{ animationDelay: "0.42s" }}>
          <div className="h-px flex-1 bg-black/10" /><span className="text-[12px] text-ink-secondary">ou</span><div className="h-px flex-1 bg-black/10" />
        </div>
        <div className="anim-in" style={{ animationDelay: "0.49s" }}>
          <Button variant="outline" full onClick={() => go("onboarding")}>Créer un compte</Button>
        </div>
      </div>
      <p className="anim-in text-center text-[11.5px] text-ink-secondary" style={{ animationDelay: "0.56s" }}>© 2026 Nutrika · Conçu pour la femme africaine</p>
    </div>
  );
}

export function ForgotPasswordScreen({ go }: { go: (s: string) => void }) {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const redirectUrl = window.location.origin + window.location.pathname;
      await signIn("password", { flow: "reset", email, redirectUrl });
      setSent(true);
    } catch {
      setError("Impossible d'envoyer l'e-mail. Vérifie ton adresse.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col px-6 pb-8 pt-14 lg:mx-auto lg:max-w-[420px]">
      <button onClick={() => go("login")} className="anim-in mb-6 text-[13px] font-semibold text-ink-secondary">← Retour à la connexion</button>
      <div className="anim-in"><Logo size="md" /></div>
      {sent ? (
        <div className="anim-in mt-10 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-2xl">✉️</div>
          <h1 className="mt-5 text-[19px] font-bold text-ink">E-mail envoyé !</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-secondary">Si un compte existe pour <span className="font-semibold text-ink">{email}</span>, tu recevras un lien pour réinitialiser ton mot de passe.</p>
          <Button className="mt-7" onClick={() => go("login")}>Retour à la connexion</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
          <h1 className="text-[21px] font-bold text-ink">Mot de passe oublié ?</h1>
          <p className="-mt-2 text-[13px] text-ink-secondary">Entre ton adresse e-mail, on t'envoie un lien pour en créer un nouveau.</p>
          <Input type="email" placeholder="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          {error && <p className="text-[12.5px] font-medium text-danger">{error}</p>}
          <Button type="submit" full disabled={busy}>{busy ? "Envoi…" : "Envoyer le lien"}</Button>
        </form>
      )}
    </div>
  );
}

export function ResetPasswordScreen({ code, go }: { code: string; go: (s: string) => void }) {
  const { signIn } = useAuthActions();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await signIn("password", { flow: "reset-verification", code, newPassword: password });
      // Successfully signed in → App navigates to the dashboard.
    } catch {
      setError("Ce lien est invalide ou a expiré. Demande un nouveau lien.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col px-6 pb-8 pt-14 lg:mx-auto lg:max-w-[420px]">
      <button onClick={() => go("login")} className="anim-in mb-6 text-[13px] font-semibold text-ink-secondary">← Retour à la connexion</button>
      <div className="anim-in"><Logo size="md" /></div>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        <h1 className="text-[21px] font-bold text-ink">Nouveau mot de passe</h1>
        <p className="-mt-2 text-[13px] text-ink-secondary">Choisis un nouveau mot de passe pour ton compte.</p>
        <Input type="password" placeholder="Nouveau mot de passe (8 caractères min.)" value={password} onChange={(e) => setPassword(e.target.value)} required className="pr-11" autoComplete="new-password" />
        <Input type="password" placeholder="Confirmer le mot de passe" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
        {error && <p className="text-[12.5px] font-medium text-danger">{error}</p>}
        <Button type="submit" full disabled={busy}>{busy ? "Mise à jour…" : "Réinitialiser mon mot de passe"}</Button>
      </form>
    </div>
  );
}
