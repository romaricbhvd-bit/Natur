import { useEffect, useState } from "react";
import { Button, Input, Pill } from "../components/ui";
import { ALIMENTS, ALLERGENES, REGIMES, OBJECTIFS, CONSERVATION_OPTS, TEMPS_CUISINE, formatFcfa, ANALYSE_STEPS, TYPE_PROFILS, SPORT_OBJECTIFS, JOURS_ENTRAINEMENT } from "../lib/constants";
import type { OnboardingAnswers } from "../lib/types";

export function OnboardingScreen({ onComplete }: { onComplete: (answers: OnboardingAnswers) => void }) {
  const [step, setStep] = useState(1);
  const totalSteps = 7;
  const [objectif, setObjectif] = useState<"perte" | "prise" | "maintien" | null>(null);
  const [typeProfil, setTypeProfil] = useState<"manque_temps" | "sportif_encadre" | null>(null);
  const [sportObjectif, setSportObjectif] = useState<"prise_masse" | "perte_gras" | "maintien" | null>(null);
  const [joursEntrainement, setJoursEntrainement] = useState<string[]>([]);
  const [aimes, setAimes] = useState<string[]>([]);
  const [evites, setEvites] = useState<string[]>([]);
  const [evitesLibre, setEvitesLibre] = useState<string[]>([]);
  const [eviteInput, setEviteInput] = useState("");
  const [regime, setRegime] = useState("Omnivore");
  const [budget, setBudget] = useState(8000);
  const [conservation, setConservation] = useState("Réfrigérateur");
  const [tempsCuisine, setTempsCuisine] = useState("30min");
  const [poids, setPoids] = useState("");
  const [taille, setTaille] = useState("");
  const [tourTaille, setTourTaille] = useState("");
  const [confetti, setConfetti] = useState(false);

  function toggleAime(f: string) {
    setEvites((e) => e.filter((x) => x !== f));
    setAimes((a) => (a.includes(f) ? a.filter((x) => x !== f) : [...a, f]));
  }
  function toggleEvite(f: string) {
    setAimes((a) => a.filter((x) => x !== f));
    setEvites((e) => (e.includes(f) ? e.filter((x) => x !== f) : [...e, f]));
  }

  function addEviteLibre() {
    const item = eviteInput.trim();
    if (!item) return;
    setEvitesLibre((list) => (list.some((x) => x.toLowerCase() === item.toLowerCase()) ? list : [...list, item]));
    setEviteInput("");
  }

  function toggleEviteLibre(item: string) {
    setEvitesLibre((list) => list.filter((x) => x !== item));
  }

  function toggleJourEntrainement(jour: string) {
    setJoursEntrainement((j) => j.includes(jour) ? j.filter((x) => x !== jour) : [...j, jour]);
  }

  function canAdvance(): boolean {
    if (step === 1) return objectif !== null;
    if (step === 2) return typeProfil !== null;
    if (step === 3) return typeProfil !== "sportif_encadre" || (sportObjectif !== null && joursEntrainement.length > 0);
    return true;
  }

  function finish() {
    if (!objectif || !typeProfil) return;
    setConfetti(true);
    const mergedEvites = [...evites, ...evitesLibre].filter(
      (x, i, arr) => arr.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i,
    );
    setTimeout(() => onComplete({
      objectif,
      type_profil: typeProfil,
      sport_objectif: typeProfil === "sportif_encadre" ? sportObjectif! : undefined,
      jours_entrainement: typeProfil === "sportif_encadre" ? joursEntrainement : undefined,
      aliments_aimes: aimes,
      aliments_evites: mergedEvites,
      regime,
      budget,
      conservation,
      temps_cuisine: tempsCuisine,
      poids: poids ? Number(poids) : undefined,
      taille: taille ? Number(taille) : undefined,
      tour_taille: tourTaille ? Number(tourTaille) : undefined,
    }), 700);
  }

  return (
    <div className="relative flex min-h-dvh flex-col px-5 pb-8 pt-8">
      <div className="mb-7 flex gap-1.5">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
            <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: i < step ? "100%" : "0%" }} />
          </div>
        ))}
      </div>

      <div className="anim-in flex-1" key={step}>
        {step === 1 && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Quel est ton objectif ?</h1>
            <div className="mt-6 flex flex-col gap-3">
              {OBJECTIFS.map((o) => (
                <button key={o.id} onClick={() => setObjectif(o.id)}
                  className={"tap-scale flex items-center justify-between rounded-card border-2 p-4 text-left transition-colors " + (objectif === o.id ? "border-primary bg-primary/10" : "border-black/5 bg-surface")}>
                  <span className="flex items-center gap-3 text-[15px] font-semibold text-ink"><span className="text-[22px]">{o.emoji}</span>{o.label}</span>
                  {objectif === o.id && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Ton profil sportif</h1>
            <p className="mt-1.5 text-[13px] text-ink-secondary">Ça nous aide à adapter ton plan à ton mode de vie.</p>
            <div className="mt-6 flex flex-col gap-3">
              {TYPE_PROFILS.map((p) => (
                <button key={p.id} onClick={() => setTypeProfil(p.id)}
                  className={"tap-scale flex flex-col rounded-card border-2 p-4 text-left transition-colors " + (typeProfil === p.id ? "border-primary bg-primary/10" : "border-black/5 bg-surface")}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-3 text-[15px] font-semibold text-ink"><span className="text-[22px]">{p.emoji}</span>{p.label}</span>
                    {typeProfil === p.id && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">✓</span>}
                  </div>
                  <p className="mt-1.5 ml-[38px] text-[12.5px] leading-relaxed text-ink-secondary">{p.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && typeProfil === "sportif_encadre" && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Ton objectif sportif</h1>
            <p className="mt-1.5 text-[13px] text-ink-secondary">Quel est ton principal objectif en sport ?</p>
            <div className="mt-6 flex flex-col gap-3">
              {SPORT_OBJECTIFS.map((o) => (
                <button key={o.id} onClick={() => setSportObjectif(o.id)}
                  className={"tap-scale flex items-center justify-between rounded-card border-2 p-4 text-left transition-colors " + (sportObjectif === o.id ? "border-primary bg-primary/10" : "border-black/5 bg-surface")}>
                  <span className="flex items-center gap-3 text-[15px] font-semibold text-ink"><span className="text-[22px]">{o.emoji}</span>{o.label}</span>
                  {sportObjectif === o.id && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">✓</span>}
                </button>
              ))}
            </div>
            <p className="mt-7 text-[13px] font-semibold text-ink">Tes jours d'entraînement</p>
            <p className="mt-1 text-[12.5px] text-ink-secondary">Sélectionne les jours où tu t'entraînes</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {JOURS_ENTRAINEMENT.map((j) => (
                <button key={j.id} onClick={() => toggleJourEntrainement(j.id)}
                  className={"tap-scale rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-colors " +
                    (joursEntrainement.includes(j.id) ? "border-primary bg-primary/10 text-primary" : "border-black/10 text-ink-secondary")}>
                  {j.short}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && typeProfil === "manque_temps" && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Tes préférences alimentaires</h1>
            <p className="mt-1.5 text-[13px] text-ink-secondary">Touche un aliment pour l'aimer 💚, touche deux fois pour l'éviter 🚫</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {ALIMENTS.map((food) => {
                const liked = aimes.includes(food), avoided = evites.includes(food);
                return (
                  <button key={food} onClick={() => (liked ? toggleEvite(food) : toggleAime(food))}
                    className={"tap-scale rounded-full border px-3.5 py-2 text-[13px] font-medium capitalize transition-colors " +
                      (liked ? "border-primary bg-primary/10 text-primary " : "") +
                      (avoided ? "border-red-400 bg-red-50 text-red-500 " : "") +
                      (!liked && !avoided ? "border-black/10 text-ink-secondary" : "")}>
                    {food}
                  </button>
                );
              })}
            </div>
            <p className="mt-6 text-[13px] font-semibold text-ink">Régime</p>
            <div className="mt-2.5 flex gap-2">
              {REGIMES.map((r) => <Pill key={r} active={regime === r} onClick={() => setRegime(r)}>{r}</Pill>)}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Aliments et plats à éviter</h1>
            <p className="mt-1.5 text-[13px] text-ink-secondary">Dis-nous ce que tu n'aimes pas ou ce à quoi tu es allergique : on l'exclura de ton plan.</p>
            <p className="mt-6 text-[13px] font-semibold text-ink">Allergènes fréquents</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ALLERGENES.map((a) => (
                <Pill key={a} tone="danger" active={evitesLibre.includes(a)} onClick={() => toggleEviteLibre(a)}>{a}</Pill>
              ))}
            </div>
            <p className="mt-7 text-[13px] font-semibold text-ink">Ajoute les tiens</p>
            <div className="mt-2.5 flex gap-2">
              <Input
                value={eviteInput}
                onChange={(e) => setEviteInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addEviteLibre(); } }}
                placeholder="Ex : foie, escargots, fufu…"
              />
              <Button variant="outline" className="shrink-0" onClick={addEviteLibre}>+ Ajouter</Button>
            </div>
            {evitesLibre.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {evitesLibre.map((item) => (
                  <button key={item} onClick={() => toggleEviteLibre(item)}
                    className="tap-scale rounded-full border border-red-400 bg-red-50 px-3.5 py-2 text-[13px] font-medium capitalize text-red-500">
                    {item} ✕
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Tes contraintes</h1>
            <p className="mt-6 text-[13px] font-semibold text-ink">Budget hebdomadaire</p>
            <p className="mt-1 text-[22px] font-bold text-primary">{formatFcfa(budget)}</p>
            <input type="range" min="2000" max="20000" step="500" value={budget} onChange={(e) => setBudget(Number(e.target.value))}
              className="range-slider mt-3 w-full" style={{ background: "linear-gradient(to right, #1A6B3C " + ((budget - 2000) / 18000 * 100) + "%, #EAEAEA " + ((budget - 2000) / 18000 * 100) + ")" }} />
            <p className="mt-7 text-[13px] font-semibold text-ink">Conservation</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {CONSERVATION_OPTS.map((c) => (
                <button key={c.id} onClick={() => setConservation(c.id)}
                  className={"tap-scale flex flex-col items-center gap-1.5 rounded-card border-2 py-3.5 transition-colors " + (conservation === c.id ? "border-primary bg-primary/10" : "border-black/5 bg-surface")}>
                  <span className="text-[22px]">{c.emoji}</span><span className="text-[11.5px] font-medium text-ink">{c.id}</span>
                </button>
              ))}
            </div>
            <p className="mt-7 text-[13px] font-semibold text-ink">Temps de cuisine</p>
            <div className="mt-2.5 flex gap-2">
              {TEMPS_CUISINE.map((t) => <Pill key={t} active={tempsCuisine === t} onClick={() => setTempsCuisine(t)}>{t}</Pill>)}
            </div>
          </div>
        )}

        {step === 6 && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Tes mensurations</h1>
            <p className="mt-1.5 text-[13px] text-ink-secondary">Optionnel — utile pour ajuster ton plan plus finement.</p>
            <div className="mt-6 flex flex-col gap-4">
              <Input type="number" inputMode="decimal" placeholder="Poids (kg)" value={poids} onChange={(e) => setPoids(e.target.value)} />
              <Input type="number" inputMode="decimal" placeholder="Taille (cm)" value={taille} onChange={(e) => setTaille(e.target.value)} />
              <Input type="number" inputMode="decimal" placeholder="Tour de taille (cm)" value={tourTaille} onChange={(e) => setTourTaille(e.target.value)} />
            </div>
          </div>
        )}

        {step === 7 && (
          <div>
            <h1 className="text-[21px] font-bold text-ink">Récapitulatif</h1>
            <p className="mt-1.5 text-[13px] text-ink-secondary">Vérifie tes réponses avant de créer ton compte.</p>
            <div className="mt-5 flex flex-col gap-3">
              <div className="rounded-card bg-surface p-4">
                <p className="text-[12px] font-semibold text-ink-secondary">Objectif</p>
                <p className="mt-0.5 text-[14px] font-semibold text-ink">{objectif === "perte" ? "🔥 Perte de poids" : objectif === "prise" ? "💪 Prise de poids" : "⚖️ Maintien"}</p>
              </div>
              <div className="rounded-card bg-surface p-4">
                <p className="text-[12px] font-semibold text-ink-secondary">Profil</p>
                <p className="mt-0.5 text-[14px] font-semibold text-ink">{typeProfil === "manque_temps" ? "⏰ Manque de temps" : "🏋️ Sportif encadré"}</p>
              </div>
              {typeProfil === "sportif_encadre" && (
                <div className="rounded-card bg-surface p-4">
                  <p className="text-[12px] font-semibold text-ink-secondary">Objectif sportif</p>
                  <p className="mt-0.5 text-[14px] font-semibold text-ink">{sportObjectif === "prise_masse" ? "💪 Prise de masse" : sportObjectif === "perte_gras" ? "🔥 Perte de gras" : "⚖️ Maintien"}</p>
                  <p className="mt-1 text-[12px] text-ink-secondary">Jours : {joursEntrainement.map((j) => j.charAt(0).toUpperCase() + j.slice(1)).join(", ")}</p>
                </div>
              )}
              <div className="rounded-card bg-surface p-4">
                <p className="text-[12px] font-semibold text-ink-secondary">Préférences</p>
                <p className="mt-0.5 text-[13px] text-ink">{aimes.length > 0 ? "Aimés : " + aimes.join(", ") : "Aucun aliment sélectionné"}</p>
                <p className="mt-0.5 text-[13px] text-red-500">{[...evites, ...evitesLibre].length > 0 ? "Évités : " + [...evites, ...evitesLibre].join(", ") : "Aucun aliment évité"}</p>
              </div>
              <div className="rounded-card bg-surface p-4">
                <p className="text-[12px] font-semibold text-ink-secondary">Budget</p>
                <p className="mt-0.5 text-[14px] font-semibold text-ink">{formatFcfa(budget)} / semaine</p>
              </div>
            </div>
            <div className="mt-6">
              <Button full onClick={finish}>Voir mon plan personnalisé</Button>
              <p className="mt-3 text-center text-[11.5px] text-ink-secondary">On analyse tes réponses, puis tu crées ton compte pour débloquer ton plan</p>
            </div>
          </div>
        )}
      </div>

      {step < 7 && (
        <div className="mt-6 flex gap-3">
          {step > 1 && <Button variant="outline" className="flex-1" onClick={() => setStep((s) => s - 1)}>Retour</Button>}
          {step === 7 ? null : (
            <Button className="flex-1" disabled={!canAdvance()} onClick={() => {
              if (step === 2 && typeProfil === "manque_temps") setStep(4);
              else setStep((s) => s + 1);
            }}>Continuer</Button>
          )}
        </div>
      )}

      {confetti && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => {
            const angle = (i / 20) * Math.PI * 2, dist = 80 + Math.random() * 80;
            const colors = ["#1A6B3C", "#2D9B5A", "#C8922A", "#E0AC4C"];
            return <span key={i} style={{
              position: "absolute", top: "45%", left: "50%", width: 7, height: 4, background: colors[i % 4],
              transform: "translate(" + Math.cos(angle) * dist + "px," + (Math.sin(angle) * dist - 40) + "px)",
              transition: "all 0.8s ease-out", opacity: 0.9,
            }} />;
          })}
        </div>
      )}
    </div>
  );
}

export function AnalyseScreen({ go }: { go: (s: string) => void }) {
  const [stepIdx, setStepIdx] = useState(0);
  useEffect(() => {
    if (stepIdx >= ANALYSE_STEPS.length) {
      const t = setTimeout(() => go("inscription"), 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStepIdx((i) => i + 1), 850);
    return () => clearTimeout(t);
  }, [stepIdx, go]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
      <div className="anim-in flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-[28px]">🧠</div>
      <h1 className="anim-in mt-5 text-[19px] font-bold text-ink">On définit ton plan personnalisé…</h1>
      <p className="anim-in mt-1.5 text-[13px] text-ink-secondary">Quelques secondes, on analyse tes réponses</p>
      <div className="mt-8 flex w-full max-w-[280px] flex-col gap-3">
        {ANALYSE_STEPS.map((s, i) => {
          const isDone = i < stepIdx, active = i === stepIdx;
          return (
            <div key={s} className="flex items-center gap-3 text-left">
              <span className={"flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " + (isDone ? "bg-success text-white" : active ? "bg-primary text-white" : "bg-track text-ink-secondary")}>
                {isDone ? "✓" : i + 1}
              </span>
              <span className={"text-[13.5px] " + (isDone || active ? "font-semibold text-ink" : "text-ink-secondary")}>{s}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
