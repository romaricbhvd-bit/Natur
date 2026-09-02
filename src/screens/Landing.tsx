import { useState } from "react";
import { Accordion, Button, Input, Logo } from "../components/ui";
import { LP_FEATURES, LP_STEPS, LP_FAQ, formatFcfa, PRIX_NUTRIKA } from "../lib/constants";

function LandingHeader({ go, onNav }: { go: (s: string) => void; onNav: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const links = [{ id: "accueil", label: "Accueil" }, { id: "tarifs", label: "Tarifs" }, { id: "contact", label: "Contact" }];
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 lg:px-8">
        <button onClick={() => onNav("accueil")} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-[18px]">🌿</div>
          <span className="text-[18px] font-bold tracking-tight text-primary">Nutrika</span>
        </button>
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <button key={l.id} onClick={() => onNav(l.id)} className="text-[14px] font-semibold text-ink-secondary transition-colors hover:text-primary">{l.label}</button>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <button onClick={() => go("login")} className="text-[14px] font-semibold text-ink-secondary hover:text-primary">Se connecter</button>
          <Button onClick={() => go("onboarding")}>Commencer</Button>
        </div>
        <button onClick={() => setOpen((o) => !o)} className="tap-scale flex h-9 w-9 items-center justify-center rounded-full bg-surface text-[18px] lg:hidden">{open ? "✕" : "☰"}</button>
      </div>
      {open && (
        <div className="border-t border-black/5 bg-white px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-3.5">
            {links.map((l) => (
              <button key={l.id} onClick={() => { onNav(l.id); setOpen(false); }} className="text-left text-[15px] font-semibold text-ink">{l.label}</button>
            ))}
            <div className="mt-2 flex flex-col gap-2.5 border-t border-black/5 pt-4">
              <Button variant="outline" full onClick={() => go("login")}>Se connecter</Button>
              <Button full onClick={() => go("onboarding")}>Commencer</Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function LandingScreen({ go }: { go: (s: string) => void }) {
  const [contactSent, setContactSent] = useState(false);

  function scrollTo(id: string) {
    const el = document.getElementById("lp-" + id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-dvh bg-white">
      <LandingHeader go={go} onNav={scrollTo} />

      {/* HERO */}
      <section id="lp-accueil" className="nutrika-leaf-pattern relative overflow-hidden">
        <div className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-10 px-5 py-14 lg:flex-row lg:gap-16 lg:px-8 lg:py-24">
          <div className="flex-1 text-center lg:text-left">
            <span className="fade-in inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-[12.5px] font-semibold text-primary">🌿 Alimentation locale, plan personnalisé</span>
            <h1 className="fade-in mt-5 text-[32px] font-bold leading-[1.15] text-ink lg:text-[46px]">Manger local,<br />atteindre ton objectif.</h1>
            <p className="fade-in mt-4 text-[15.5px] leading-relaxed text-ink-secondary lg:text-[17px]">
              Nutrika définit chaque semaine ton plan de repas, avec les aliments de ton marché, selon ton objectif et ton budget. Fini les régimes copiés-collés d'ailleurs.
            </p>
            <div className="fade-in mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Button className="!px-7 !py-4 !text-[16px]" onClick={() => go("onboarding")}>Découvrir mon plan</Button>
              <Button variant="outline" className="!px-7 !py-4 !text-[16px]" onClick={() => scrollTo("tarifs")}>Voir les tarifs</Button>
            </div>
            <p className="fade-in mt-3.5 text-[12.5px] text-ink-secondary">10 000 FCFA · Paiement unique · Mobile Money accepté</p>
          </div>
          <div className="fade-in flex-1">
            <div className="mx-auto flex max-w-[300px] items-center justify-center rounded-[28px] bg-white p-3 shadow-soft ring-1 ring-black/5 lg:max-w-[320px]">
              <div className="w-full rounded-[20px] bg-surface p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gold">Jus du jour</p>
                <p className="mt-0.5 text-[15px] font-bold text-ink">Bissap glacé</p>
                <div className="mt-4 rounded-card bg-white p-3.5 shadow-soft">
                  <p className="text-[11.5px] font-semibold text-ink-secondary">☀️ Déjeuner · 40 min</p>
                  <p className="mt-1 text-[14px] font-bold text-ink">Riz au gras aux légumes</p>
                  <span className="mt-2 inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[10.5px] font-semibold text-primary">620 kcal</span>
                </div>
                <div className="mt-2.5 rounded-card bg-white p-3.5 shadow-soft opacity-70">
                  <p className="text-[11.5px] font-semibold text-ink-secondary">🌙 Dîner · 25 min</p>
                  <p className="mt-1 text-[14px] font-bold text-ink">Soupe de gombo au poisson</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="mx-auto max-w-6xl px-5 py-14 lg:px-8 lg:py-20">
        <h2 className="text-center text-[24px] font-bold text-ink lg:text-[30px]">Comment ça marche</h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {LP_STEPS.map((s, i) => (
            <div key={i} className="rounded-card bg-surface p-6 text-center shadow-soft">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-[26px]">{s.emoji}</div>
              <p className="mt-4 text-[15.5px] font-bold text-ink">{s.titre}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-secondary">{s.texte}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="bg-surface px-5 py-14 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-[24px] font-bold text-ink lg:text-[30px]">Pourquoi Nutrika</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LP_FEATURES.map((f, i) => (
              <div key={i} className="rounded-card bg-white p-5 shadow-soft">
                <div className="text-[24px]">{f.emoji}</div>
                <p className="mt-3 text-[14.5px] font-bold text-ink">{f.titre}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-secondary">{f.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TARIFS */}
      <section id="lp-tarifs" className="mx-auto max-w-6xl px-5 py-14 lg:px-8 lg:py-20">
        <h2 className="text-center text-[24px] font-bold text-ink lg:text-[30px]">Un tarif unique, sans surprise</h2>
        <p className="mt-2 text-center text-[14px] text-ink-secondary">10 000 FCFA pour un accès complet — paiement unique, pas d'abonnement.</p>
        <div className="mx-auto mt-10 max-w-md lg:max-w-lg">
          <div className="relative rounded-card border-2 border-primary bg-surface p-8 text-center">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white">Nutrika</span>
            <div className="mt-4 flex items-baseline justify-center gap-2.5">
              <span className="text-[44px] font-bold leading-none text-ink">{formatFcfa(PRIX_NUTRIKA)}</span>
            </div>
            <p className="mt-1.5 text-[12.5px] text-ink-secondary">paiement unique · accès complet</p>
            <ul className="mx-auto mt-6 flex max-w-xs flex-col gap-2.5 text-left">
              {["Plan personnalisé chaque semaine", "Recettes africaines adaptées à ton objectif", "Liste de courses automatique", "Suivi de progression", "Mode batch cooking & repas express"].map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13.5px] text-ink">✓ <span>{f}</span></li>
              ))}
            </ul>
            <Button full className="mt-7" onClick={() => go("onboarding")}>Commencer maintenant — {formatFcfa(PRIX_NUTRIKA)}</Button>
            <div className="mt-5 flex items-center justify-center gap-4 text-[12px] text-ink-secondary">
              <span>📱 Mixx by Yas</span>
              <span>📱 Moov Money</span>
              <span>📱 Wave</span>
              <span>💳 Carte</span>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-3xl">
          <p className="mb-1 text-center text-[15px] font-bold text-ink">Questions fréquentes</p>
          <Accordion items={LP_FAQ} />
        </div>
      </section>

      {/* CONTACT */}
      <section id="lp-contact" className="bg-surface px-5 py-14 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-[24px] font-bold text-ink lg:text-[28px]">Une question ? Écris-nous.</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-secondary">Notre équipe répond sous 24h, en français, depuis Lomé.</p>
            <div className="mt-6 flex flex-col gap-3 text-[14px] text-ink">
              <p>📧 contact@nutrika.food</p>
              <p>📍 Lomé, Togo</p>
              <p>💬 WhatsApp : +228 96 61 27 58</p>
            </div>
          </div>
          <div className="rounded-card bg-white p-6 shadow-soft">
            {!contactSent ? (
              <form onSubmit={(e) => { e.preventDefault(); setContactSent(true); }} className="flex flex-col gap-3.5">
                <Input placeholder="Ton nom" required />
                <Input type="email" placeholder="Ton e-mail" required />
                <textarea placeholder="Ton message" required rows={4} className="w-full rounded-input border border-black/10 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none" />
                <Button type="submit" full>Envoyer le message</Button>
              </form>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-2xl">✓</div>
                <p className="mt-4 text-[15px] font-bold text-ink">Message envoyé !</p>
                <p className="mt-1 text-[13px] text-ink-secondary">On te répond très vite.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-black/5 px-5 py-8 text-center">
        <Logo size="sm" />
        <p className="mt-3 text-[12px] text-ink-secondary">© 2026 Nutrika · Conçu pour la femme africaine</p>
      </footer>
    </div>
  );
}
