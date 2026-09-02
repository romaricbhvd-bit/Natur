import { useMemo, useState, type FormEvent } from "react";
import { Button, Input, PageHeader, Sheet, DaySelector, MealCard, JuiceCard, StreakCard, CalorieRing, MacroBar, WeightChart, Accordion, Pill } from "../components/ui";
import { OBJECTIFS, CONSERVATION_OPTS, TEMPS_CUISINE, ALIMENTS, REGIMES, OBJECTIF_LABEL, formatFcfa, weekDatesLabel, SHARE_OPTIONS, ABONNEMENT_FAQ, todayJour, TYPE_ICON, TYPE_LABEL, COURSE_CATEGORIES, categorizeIngredient, PRIX_NUTRIKA } from "../lib/constants";
import type { Profile, CurrentMenu, Mensuration } from "../lib/types";
import type { Meal } from "../convex/shared";

/* ---------------- Dashboard ---------------- */

export function DashboardScreen({ profile, menu, onToggle, onOpen }: {
  profile: Profile;
  menu: CurrentMenu;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const [selectedDay, setSelectedDay] = useState(todayJour());
  const today = todayJour();
  const todayPlan = menu.days.find((d) => d.jour === today)!;
  const dayPlan = menu.days.find((d) => d.jour === selectedDay)!;
  const totalPrepared = menu.days.flatMap((d) => d.meals).filter((m) => m.prepared).length;
  const totalMeals = menu.days.flatMap((d) => d.meals).length;
  const isSunday = new Date().getDay() === 0;
  const isFresh = new Date(menu.generatedAt).toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);

  const preparedToday = todayPlan.meals.filter((m) => m.prepared);
  const consumed = preparedToday.reduce((s, m) => s + m.calories_approx, 0);
  const macros = preparedToday.reduce(
    (acc, m) => ({
      glucides: acc.glucides + m.macros.glucides_g,
      proteines: acc.proteines + m.macros.proteines_g,
      lipides: acc.lipides + m.macros.lipides_g,
    }),
    { glucides: 0, proteines: 0, lipides: 0 },
  );
  const remainingMeals = todayPlan.meals.filter((m) => !m.prepared);

  const isManqueTemps = profile.type_profil === "manque_temps";

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <h1 className="text-[21px] font-bold text-ink">Bonjour {profile.nom} 👋</h1>
          <p className="mt-0.5 text-[13px] text-ink-secondary">{weekDatesLabel()}</p>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1.5 text-[12px] font-semibold text-primary">{OBJECTIF_LABEL[profile.objectif]}</span>
      </header>
      {(isSunday || isFresh) && (
        <div className="anim-in mx-5 rounded-card bg-gold/15 px-4 py-3 text-center text-[13px] font-semibold text-gold">
          ✨ Ton nouveau plan de la semaine est prêt !
        </div>
      )}
      {isManqueTemps && (
        <div className="mx-5 rounded-card border border-gold/30 bg-gold/10 px-4 py-3">
          <p className="text-[13px] font-bold text-ink">💡 Mode {isManqueTemps ? "Manque de temps" : "Sportif"}</p>
          <p className="mt-1 text-[12px] text-ink-secondary">
            {isManqueTemps
              ? "On te propose des repas express le soir et des conseils pour mener à bien au déjeuner."
              : "Ton plan est adapté à tes jours d'entraînement."}
          </p>
        </div>
      )}
      {!isManqueTemps && (
        <>
          <CalorieRing consumed={consumed} target={profile.calories_cible} />
          <div className="grid grid-cols-1 gap-3 px-5">
            <MacroBar label="Glucides" value={macros.glucides} target={profile.macros_cible.glucides_g} color="#C8922A" />
            <MacroBar label="Protéines" value={macros.proteines} target={profile.macros_cible.proteines_g} color="#1A6B3C" />
            <MacroBar label="Lipides" value={macros.lipides} target={profile.macros_cible.lipides_g} color="#124F2C" />
          </div>
        </>
      )}
      {isManqueTemps && (
        <div className="px-5">
          <div className="rounded-card bg-surface p-4 shadow-soft">
            <p className="text-[13px] font-semibold text-ink">🎯 Progression</p>
            <p className="mt-1 text-[24px] font-bold text-primary">{totalPrepared}/{totalMeals}</p>
            <p className="text-[12px] text-ink-secondary">repas préparés cette semaine</p>
          </div>
        </div>
      )}
      <div className="px-5">
        {remainingMeals.length > 0 ? (
          <>
            <p className="mb-2 text-[12px] font-semibold text-ink-secondary">Repas restants aujourd'hui</p>
            <div className="flex flex-wrap gap-2">
              {remainingMeals.map((m) => (
                <span key={m.id} className="rounded-full bg-surface px-3 py-1.5 text-[12px] font-medium text-ink">{TYPE_ICON[m.type]} {TYPE_LABEL[m.type]}</span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-[13px] font-semibold text-success">✓ Tous tes repas du jour sont validés !</p>
        )}
        {profile.streak_jours >= 2 && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 text-[12px] font-semibold text-gold">🔥 {profile.streak_jours} jours consécutifs</span>
        )}
      </div>
      <DaySelector active={selectedDay} onChange={setSelectedDay} />
      <div className="flex flex-col gap-3 px-5">
        {dayPlan.meals.map((m, i) => <MealCard key={m.id} meal={m} index={i} onToggle={onToggle} onOpen={onOpen} />)}
        <JuiceCard nom={dayPlan.jus.nom} />
      </div>
      <div className="px-5"><StreakCard prepared={totalPrepared} total={totalMeals} /></div>
    </div>
  );
}

/* ---------------- Menu ---------------- */

export function MenuScreen({ menu, onToggle, onOpen }: {
  menu: CurrentMenu;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const [selectedDay, setSelectedDay] = useState(todayJour());
  const dayPlan = menu.days.find((d) => d.jour === selectedDay)!;

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="px-5 pt-6">
        <h1 className="text-[21px] font-bold text-ink">Ton plan</h1>
        <p className="mt-0.5 text-[13px] text-ink-secondary">Explore les repas de toute ta semaine</p>
      </header>
      <DaySelector active={selectedDay} onChange={setSelectedDay} />
      <div className="flex flex-col gap-3 px-5">
        {dayPlan.meals.map((m, i) => <MealCard key={m.id} meal={m} index={i} onToggle={onToggle} onOpen={onOpen} />)}
        <JuiceCard nom={dayPlan.jus.nom} />
      </div>
    </div>
  );
}

/* ---------------- Recette ---------------- */

export function RecetteScreen({ meal, objectif, onBack, onToggle }: {
  meal: Meal;
  objectif: string;
  onBack: () => void;
  onToggle: (id: string) => void;
}) {
  const [tab, setTab] = useState("ingredients");
  return (
    <div className="min-h-dvh pb-28">
      <div className="relative bg-gradient-to-br from-primary to-primary-dark px-5 pb-6 pt-6 text-white">
        <button onClick={onBack} className="tap-scale flex h-9 w-9 items-center justify-center rounded-full bg-white/15">←</button>
        <h1 className="mt-5 text-[22px] font-bold leading-tight">{meal.nom}</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold">⏱ {meal.temps_preparation}</span>
          <span className="inline-flex items-center rounded-full bg-gold/90 px-3 py-1.5 text-[12px] font-semibold">🎯 {OBJECTIF_LABEL[objectif].slice(2)}</span>
        </div>
      </div>
      <div className="sticky top-0 z-20 flex bg-white border-b border-black/5">
        {([["ingredients", "Ingrédients"], ["preparation", "Préparation"], ["bienfaits", "Bienfaits"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className="relative flex-1 px-2 py-3.5 text-center text-[13px] font-semibold">
            <span className={tab === id ? "text-primary" : "text-ink-secondary"}>{label}</span>
            {tab === id && <div className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-primary" />}
          </button>
        ))}
      </div>
      <div className="anim-in px-5 py-5" key={tab}>
        {tab === "ingredients" && (
          <ol className="flex flex-col gap-3">
            {meal.condiments.map((c, i) => (
              <li key={i} className="flex items-center justify-between border-b border-dashed border-black/10 pb-3 text-[14px]">
                <span className="flex items-center gap-3 text-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">{i + 1}</span>
                  {c.nom}
                </span>
                <span className="font-semibold text-ink-secondary">{c.quantite}</span>
              </li>
            ))}
          </ol>
        )}
        {tab === "preparation" && (
          <ol className="flex flex-col gap-4">
            {meal.etapes.map((e, i) => (
              <li key={i} className="flex gap-3 border-b border-dashed border-black/10 pb-4 last:border-none">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">{i + 1}</span>
                <p className="text-[14px] leading-relaxed text-ink">{e}</p>
              </li>
            ))}
          </ol>
        )}
        {tab === "bienfaits" && (
          <div className="flex flex-col gap-3">
            {meal.bienfaits.map((b, i) => (
              <div key={i} className="rounded-card bg-surface p-4">
                <p className="text-[13.5px] font-bold text-ink">{b.titre}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-secondary">{b.description}</p>
              </div>
            ))}
            <div className="rounded-card border border-primary/20 bg-primary/5 p-4">
              <p className="text-[13px] font-bold text-primary">🎯 Comment ce plat t'aide</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink">{meal.lien_objectif}</p>
            </div>
          </div>
        )}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-app border-t border-black/5 bg-white px-5 py-3.5">
        <button onClick={() => onToggle(meal.id)}
          className={"tap-scale flex w-full items-center justify-center gap-2 rounded-button py-3.5 text-[15px] font-semibold text-white transition-colors " + (meal.prepared ? "bg-success" : "bg-primary")}>
          ✓ {meal.prepared ? "Préparé !" : "Marquer comme préparé"}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Abonnement (paid page) ---------------- */

export function AbonnementScreen() {
  return (
    <div className="pb-6">
      <PageHeader title="Ton accès Nutrika" subtitle="Paiement unique — accès complet" />
      <div className="mt-5 flex flex-col gap-4 px-5">
        <div className="rounded-card border-2 border-primary bg-surface p-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-[26px]">🌿</div>
          <div className="mt-3 flex items-baseline justify-center gap-2">
            <span className="text-[22px] font-bold text-ink">{formatFcfa(PRIX_NUTRIKA)}</span>
          </div>
          <p className="mt-1.5 text-[15px] font-bold text-ink">Accès complet à Nutrika</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-secondary">Plan personnalisé chaque semaine, recettes africaines, liste de courses, suivi de progression — paiement unique, pas d'abonnement.</p>
        </div>
        <div className="rounded-card border border-black/10 bg-white p-5">
          <p className="text-[14px] font-bold text-ink">Ce qui est inclus 💚</p>
          <ul className="mt-3 flex flex-col gap-2">
            {["Plan alimentaire personnalisé chaque semaine", "Recettes africaines adaptées à ton objectif", "Mode batch cooking & repas express", "Liste de courses automatique", "Suivi de progression illimité", "Mode 'pause déjeuner hors domicile'"].map((f) => (
              <li key={f} className="flex items-start gap-2 text-[13px] text-ink">✓ <span>{f}</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-card border border-black/10 bg-white p-5">
          <p className="text-[14px] font-bold text-ink">Moyens de paiement</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["📱 Mixx by Yas", "📱 Moov Money", "📱 Wave", "💳 Carte bancaire"].map((m) => (
              <span key={m} className="rounded-full bg-surface px-3 py-1.5 text-[12px] font-medium text-ink">{m}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-7 px-5">
        <p className="mb-1 text-[15px] font-bold text-ink">Questions fréquentes</p>
        <Accordion items={ABONNEMENT_FAQ} />
      </div>
    </div>
  );
}

/* ---------------- Courses (Shopping List) ---------------- */

export function CoursesScreen({ profile, menu }: {
  profile: Profile;
  menu: CurrentMenu;
}) {
  const allIngredients = useMemo(() => {
    const map = new Map<string, { nom: string; quantite: string; categorie: string }>();
    for (const day of menu.days) {
      for (const meal of day.meals) {
        for (const c of meal.condiments) {
          const key = c.nom.toLowerCase().trim();
          if (map.has(key)) {
            const existing = map.get(key)!;
            existing.quantite += " + " + c.quantite;
          } else {
            map.set(key, {
              nom: c.nom,
              quantite: c.quantite,
              categorie: categorizeIngredient(c.nom),
            });
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.categorie.localeCompare(b.categorie));
  }, [menu]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof allIngredients> = {};
    for (const item of allIngredients) {
      if (!groups[item.categorie]) groups[item.categorie] = [];
      groups[item.categorie].push(item);
    }
    return groups;
  }, [allIngredients]);

  return (
    <div className="flex flex-col gap-5 pb-6">
      <PageHeader title="Liste de courses" subtitle={`${allIngredients.length} ingrédients pour ta semaine`} />
      <div className="px-5">
        <p className="text-[12px] text-ink-secondary">Basée sur ton plan de la semaine — tous les repas combinés</p>
      </div>
      {COURSE_CATEGORIES.map((cat) => {
        const items = grouped[cat];
        if (!items || items.length === 0) return null;
        return (
          <div key={cat} className="px-5">
            <p className="mb-2 text-[13px] font-bold text-ink">{cat}</p>
            <div className="rounded-card bg-surface divide-y divide-black/5">
              {items.map((item) => (
                <div key={item.nom} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-[13px] text-ink">{item.nom}</span>
                  <span className="text-[12px] font-medium text-ink-secondary">{item.quantite}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Batch Cooking ---------------- */

export function BatchCookingScreen({ menu }: { menu: CurrentMenu }) {
  // Group meals by preparation complexity for batch cooking sessions
  const weekendMeals = useMemo(() => {
    const sat = menu.days.find((d) => d.jour === "samedi");
    const sun = menu.days.find((d) => d.jour === "dimanche");
    if (!sat || !sun) return null;

    // Meals that can be batch-prepared (longer cook time, keeps well)
    const batchable = menu.days.flatMap((d) => d.meals)
      .filter((m) => {
        const time = m.temps_preparation.toLowerCase();
        return time.includes("30") || time.includes("40") || time.includes("45") || time.includes("1h");
      });

    return {
      samedi: sat,
      dimanche: sun,
      batchable,
    };
  }, [menu]);

  return (
    <div className="flex flex-col gap-5 pb-6">
      <PageHeader title="Batch Cooking" subtitle="Prépare tes repas à l'avance" />
      <div className="mx-5 rounded-card bg-primary/10 p-4">
        <p className="text-[13px] font-bold text-primary">💡 Astuce batch cooking</p>
        <p className="mt-1 text-[12.5px] text-ink-secondary">Consacre 1-2 heures le weekend pour préparer les bases de tes repas de la semaine. Cuire le riz, préparer les sauces, laver et couper les légumes — tu gagneras du temps tous les soirs.</p>
      </div>

      <div className="px-5">
        <p className="mb-3 text-[14px] font-bold text-ink">🍳 Session Samedi</p>
        <div className="flex flex-col gap-2">
          {["Cuire le riz / fonio / attiéké pour 3-4 repas",
            "Préparer les sauces de base (tomate, arachide, gombo)",
            "Laver et couper tous les légumes de la semaine",
            "Portionner les protéines (poisson, poulet)"].map((tip, i) => (
            <div key={i} className="flex items-start gap-3 rounded-card bg-surface p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">{i + 1}</span>
              <span className="text-[13px] text-ink">{tip}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5">
        <p className="mb-3 text-[14px] font-bold text-ink">🥘 Session Dimanche</p>
        <div className="flex flex-col gap-2">
          {["Préparer les plats en ragoût pour les dîners de la semaine",
            "Assembler les salades / bowls prêts à réchauffer",
            "Préparer les jus et infusions en bouteille",
            "Mariner les protéines pour les repas de semaine"].map((tip, i) => (
            <div key={i} className="flex items-start gap-3 rounded-card bg-surface p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-white">{i + 1}</span>
              <span className="text-[13px] text-ink">{tip}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5">
        <p className="mb-3 text-[14px] font-bold text-ink">📦 Rangement</p>
        <div className="rounded-card bg-surface p-4 text-[13px] text-ink-secondary leading-relaxed">
          Utilise des contenants hermétiques pour chaque repas. Étiquete avec le jour et le type de repas. Le riz se garde 4-5 jours au frigo. Les sauces tiennent 3-4 jours. Les légumes lavés et coupés se conservent 2-3 jours.
        </div>
      </div>
    </div>
  );
}

/* ---------------- Suivi ---------------- */

function ShareSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [done, setDone] = useState<string | null>(null);
  function pick(o: string) { setDone(o); setTimeout(() => { setDone(null); onClose(); }, 600); }
  return (
    <Sheet open={open} onClose={onClose} title="Partager ma progression">
      <div className="grid grid-cols-4 gap-3">
        {SHARE_OPTIONS.map((o) => (
          <button key={o} onClick={() => pick(o)} className="tap-scale flex flex-col items-center gap-1.5 rounded-card p-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-primary">{done === o ? "✓" : "↗"}</div>
            <span className="text-center text-[10.5px] font-medium text-ink-secondary">{o}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function SuiviScreen({ profile, mensurations, onAddMensuration }: {
  profile: Profile;
  mensurations: Mensuration[];
  onAddMensuration: (m: { poids: number; activite?: string }) => void;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [milestoneShareOpen, setMilestoneShareOpen] = useState(false);
  const [poids, setPoids] = useState("");
  const [activite, setActivite] = useState("");
  const [saved, setSaved] = useState(false);

  const kgPerdus = mensurations.length ? Math.max(Math.round((mensurations[0].poids - (profile.poids_actuel ?? mensurations[0].poids)) * 10) / 10, 0) : 0;
  const pctObjectif = useMemo(() => {
    if (!mensurations.length || !profile.poids_objectif) return 0;
    const depart = mensurations[0].poids;
    const actuel = profile.poids_actuel ?? depart;
    const total = depart - profile.poids_objectif;
    if (total <= 0) return 100;
    return Math.min(Math.round(((depart - actuel) / total) * 100), 100);
  }, [mensurations, profile]);

  function submitAdd(e: FormEvent) {
    e.preventDefault();
    if (!poids) return;
    onAddMensuration({ poids: Number(poids), activite: activite || undefined });
    setPoids("");
    setActivite("");
    setAddOpen(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const isManqueTemps = profile.type_profil === "manque_temps";

  return (
    <div className="flex flex-col gap-5 pb-6">
      <PageHeader title="Ton suivi" subtitle="Vois le chemin parcouru" />
      {saved && <p className="anim-in mx-5 rounded-card bg-success/10 px-4 py-2.5 text-center text-[12.5px] font-semibold text-success">Mesure enregistrée ✓</p>}
      <div className="anim-in relative mx-5 overflow-hidden rounded-card bg-gradient-to-br from-gold to-gold-light p-5 text-white shadow-soft">
        <p className="text-[14.5px] font-bold">Partage ta progression</p>
        <p className="mt-1 text-[12.5px] text-white/85">Montre le chemin parcouru cette semaine</p>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setShareOpen(true)} className="tap-scale flex-1 rounded-full bg-white/20 py-2.5 text-[13px] font-semibold backdrop-blur">⬇ Télécharger</button>
          <button onClick={() => setShareOpen(true)} className="tap-scale flex-1 rounded-full bg-white py-2.5 text-[13px] font-semibold text-gold">↗ Partager</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 px-5">
        <div className="rounded-card bg-surface p-3.5 text-center shadow-soft"><p className="text-[18px] font-bold text-ink">{profile.poids_actuel ?? "—"} kg</p><p className="text-[11px] text-ink-secondary">Poids actuel</p></div>
        <div className="rounded-card bg-surface p-3.5 text-center shadow-soft"><p className="text-[18px] font-bold text-ink">{profile.poids_objectif ?? "—"} kg</p><p className="text-[11px] text-ink-secondary">Objectif</p></div>
        <div className="rounded-card bg-surface p-3.5 text-center shadow-soft"><p className="text-[18px] font-bold text-ink">{profile.semaines_suivies}</p><p className="text-[11px] text-ink-secondary">Semaines suivies</p></div>
      </div>
      {pctObjectif > 0 && pctObjectif < 100 && (
        <div className="px-5">
          <div className="rounded-card bg-surface p-4 shadow-soft">
            <p className="mb-2 text-[12px] font-semibold text-ink-secondary">Progression vers ton objectif</p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-track">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-light transition-all duration-700" style={{ width: pctObjectif + "%" }} />
            </div>
            <p className="mt-1.5 text-[12px] font-bold text-primary">{pctObjectif}% atteint</p>
          </div>
        </div>
      )}
      <div className="px-5"><Button variant="outline" full onClick={() => setAddOpen(true)}>+ Ajouter une mesure</Button></div>
      <div className="px-5">
        <p className="mb-3 text-[13px] font-semibold text-ink">Évolution du poids</p>
        {mensurations.length > 0 ? (
          <div className="rounded-card bg-surface p-3 shadow-soft"><WeightChart data={mensurations} /></div>
        ) : (
          <div className="rounded-card bg-surface p-6 text-center shadow-soft"><p className="text-[13px] text-ink-secondary">{isManqueTemps ? "Ajoute des mesures pour suivre ta progression simplement" : "Commence à enregistrer tes mesures pour voir ta progression"}</p></div>
        )}
      </div>
      <div className="px-5">
        <p className="mb-3 text-[13px] font-semibold text-ink">Historique</p>
        <div className="flex flex-col gap-2">
          {[...mensurations].reverse().map((m) => (
            <div key={m.date} className="flex items-center justify-between rounded-card bg-surface px-4 py-3 shadow-soft">
              <div>
                <p className="text-[13px] font-semibold text-ink">{new Date(m.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "long" })}</p>
                {m.activite && <p className="text-[11.5px] text-ink-secondary">{m.activite}</p>}
              </div>
              <p className="text-[15px] font-bold text-primary">{m.poids} kg</p>
            </div>
          ))}
        </div>
      </div>
      <div className="anim-in mx-5 flex items-center gap-3 rounded-card bg-primary/10 p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white text-xl">🏆</div>
        <div className="flex-1">
          <p className="text-[13.5px] font-bold text-ink">🏆 Félicitations ! {kgPerdus > 0 ? kgPerdus + " kg perdus" : "Bon départ"}</p>
          <p className="text-[12px] text-ink-secondary">Continue comme ça, ta régularité paie.</p>
        </div>
        <button onClick={() => setMilestoneShareOpen(true)} className="tap-scale shrink-0 text-[12px] font-semibold text-primary">Partager</button>
      </div>
      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="Ajouter une mesure">
        <p className="mb-3 text-[12.5px] text-ink-secondary">Renseigne ton poids actuel pour mettre à jour ta progression.</p>
        <form onSubmit={submitAdd} className="flex flex-col gap-3.5">
          <Input type="number" inputMode="decimal" placeholder="Poids (kg) *" value={poids} onChange={(e) => setPoids(e.target.value)} required />
          <Input placeholder="Activité (optionnel)" value={activite} onChange={(e) => setActivite(e.target.value)} />
          <Button type="submit" full>Enregistrer</Button>
        </form>
      </Sheet>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
      <ShareSheet open={milestoneShareOpen} onClose={() => setMilestoneShareOpen(false)} />
    </div>
  );
}

/* ---------------- Profil ---------------- */

export function ProfilScreen({ profile, go, onLogout }: {
  profile: Profile;
  go: (s: string) => void;
  onLogout: () => void;
}) {
  const [editObjectif, setEditObjectif] = useState(false);
  const [editPrefs, setEditPrefs] = useState(false);
  const [editBudget, setEditBudget] = useState(false);
  const [editNom, setEditNom] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isManqueTemps = profile.type_profil === "manque_temps";

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="flex flex-col items-center gap-2 px-5 pt-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-3xl">👩🏾</div>
        <p className="text-[18px] font-bold text-ink">{profile.nom}</p>
        <p className="text-[13px] text-ink-secondary">{profile.email}</p>
        <button onClick={() => setEditNom(true)} className="tap-scale text-[12px] font-semibold text-primary">✎ Modifier mon nom</button>
      </header>
      <div className="flex flex-col gap-3 px-5">
        <div className="rounded-card bg-surface p-4 shadow-soft">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-ink">Profil</p>
          </div>
          <p className="text-[14px] font-semibold text-ink">{isManqueTemps ? "⏰ Manque de temps" : "🏋️ Sportif encadré"}</p>
          {profile.sport_objectif && <p className="mt-0.5 text-[12px] text-ink-secondary">Objectif sportif : {profile.sport_objectif === "prise_masse" ? "Prise de masse" : profile.sport_objectif === "perte_gras" ? "Perte de gras" : "Maintien"}</p>}
          {profile.jours_entrainement && profile.jours_entrainement.length > 0 && <p className="mt-0.5 text-[12px] text-ink-secondary">Jours d'entraînement : {profile.jours_entrainement.join(", ")}</p>}
        </div>
        <div className="rounded-card bg-surface p-4 shadow-soft">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-ink">Objectif</p>
            <button onClick={() => setEditObjectif(true)} className="tap-scale text-[12px] font-semibold text-primary">✎ Modifier</button>
          </div>
          <p className="text-[14px] font-semibold text-ink">{OBJECTIF_LABEL[profile.objectif]}</p>
        </div>
        <div className="rounded-card bg-surface p-4 shadow-soft">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-ink">Préférences alimentaires</p>
            <button onClick={() => setEditPrefs(true)} className="tap-scale text-[12px] font-semibold text-primary">✎ Modifier</button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {profile.aliments_aimes.map((f) => <span key={f} className="rounded-full bg-primary/10 px-2.5 py-1 text-[11.5px] font-medium capitalize text-primary">{f}</span>)}
            {profile.aliments_evites.map((f) => <span key={f} className="rounded-full bg-red-50 px-2.5 py-1 text-[11.5px] font-medium capitalize text-red-500">🚫 {f}</span>)}
          </div>
        </div>
        <div className="rounded-card bg-surface p-4 shadow-soft">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-ink">Budget & conservation</p>
            <button onClick={() => setEditBudget(true)} className="tap-scale text-[12px] font-semibold text-primary">✎ Modifier</button>
          </div>
          <p className="text-[14px] font-semibold text-ink">{formatFcfa(profile.budget)} / semaine</p>
          <p className="mt-0.5 text-[12.5px] text-ink-secondary">{profile.conservation} · {profile.temps_cuisine}</p>
        </div>
        <div className="rounded-card bg-primary/10 p-4">
          <p className="text-[13px] font-semibold text-primary">Ton compte</p>
          <p className="mt-1 text-[15px] font-bold text-ink">{profile.paye ? "Accès complet ✓" : "Accès en attente"}</p>
          <button onClick={() => go("abonnement")} className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-primary">En savoir plus →</button>
        </div>
        <div className="rounded-card bg-surface p-4 shadow-soft">
          <p className="mb-2.5 text-[13px] font-semibold text-ink">À propos</p>
          <div className="flex flex-col divide-y divide-black/5">
            <div className="flex items-center justify-between py-2 text-[13px] text-ink-secondary">Version <span className="text-ink">2.0.0</span></div>
            <div className="flex items-center justify-between py-2 text-[13px] text-ink-secondary">Politique de confidentialité <span>›</span></div>
            <div className="flex items-center justify-between py-2 text-[13px] text-ink-secondary">Conditions d'utilisation <span>›</span></div>
          </div>
        </div>
        <button onClick={() => setConfirmLogout(true)} className="tap-scale mt-2 flex items-center justify-center gap-2 rounded-button border border-red-400 py-3.5 text-[14px] font-semibold text-red-500">⎋ Se déconnecter</button>
      </div>

      <Sheet open={editObjectif} onClose={() => setEditObjectif(false)} title="Modifier mon objectif">
        <EditObjectifSheet profile={profile} onClose={() => setEditObjectif(false)} />
      </Sheet>
      <Sheet open={editPrefs} onClose={() => setEditPrefs(false)} title="Préférences alimentaires">
        <EditPrefsSheet profile={profile} onClose={() => setEditPrefs(false)} />
      </Sheet>
      <Sheet open={editBudget} onClose={() => setEditBudget(false)} title="Budget & conservation">
        <EditBudgetSheet profile={profile} onClose={() => setEditBudget(false)} />
      </Sheet>
      <Sheet open={editNom} onClose={() => setEditNom(false)} title="Modifier mon nom">
        <EditNomSheet profile={profile} onClose={() => setEditNom(false)} />
      </Sheet>
      <Sheet open={confirmLogout} onClose={() => setConfirmLogout(false)} title="Se déconnecter ?">
        <p className="text-[13.5px] text-ink-secondary">Tu devras te reconnecter avec ton e-mail et ton mot de passe.</p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmLogout(false)}>Annuler</Button>
          <Button variant="danger-outline" className="flex-1" onClick={onLogout}>Se déconnecter</Button>
        </div>
      </Sheet>
    </div>
  );
}

/* ------- Profil edit sheets (real mutations) ------- */

import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

function EditObjectifSheet({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const updateObjectif = useMutation(api.users.updateObjectif);
  const [objectif, setObjectif] = useState(profile.objectif);
  return (
    <div className="flex flex-col gap-3">
      {OBJECTIFS.map((o) => (
        <button key={o.id} onClick={() => setObjectif(o.id)}
          className={"tap-scale flex items-center gap-3 rounded-card border-2 p-4 text-left " + (objectif === o.id ? "border-primary bg-primary/10" : "border-black/5 bg-white")}>
          <span className="text-[20px]">{o.emoji}</span><span className="text-[14px] font-semibold text-ink">{o.label}</span>
        </button>
      ))}
      <Button full className="mt-1" onClick={async () => { await updateObjectif({ objectif }); onClose(); }}>Enregistrer</Button>
    </div>
  );
}

function EditPrefsSheet({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const updatePrefs = useMutation(api.users.updatePrefs);
  const [aimes, setAimes] = useState<string[]>(profile.aliments_aimes);
  const [evites, setEvites] = useState<string[]>(profile.aliments_evites);
  const [regime, setRegime] = useState(profile.regime);
  function toggleAime(f: string) {
    setEvites((e) => e.filter((x) => x !== f));
    setAimes((a) => (a.includes(f) ? a.filter((x) => x !== f) : [...a, f]));
  }
  function toggleEvite(f: string) {
    setAimes((a) => a.filter((x) => x !== f));
    setEvites((e) => (e.includes(f) ? e.filter((x) => x !== f) : [...e, f]));
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {ALIMENTS.map((food) => {
          const liked = aimes.includes(food), avoided = evites.includes(food);
          return (
            <button key={food} onClick={() => (liked ? toggleEvite(food) : toggleAime(food))}
              className={"tap-scale rounded-full border px-3.5 py-2 text-[13px] font-medium capitalize " +
                (liked ? "border-primary bg-primary/10 text-primary " : "") + (avoided ? "border-red-400 bg-red-50 text-red-500 " : "") +
                (!liked && !avoided ? "border-black/10 text-ink-secondary" : "")}>
              {food}
            </button>
          );
        })}
      </div>
      <p className="mt-5 text-[13px] font-semibold text-ink">Régime</p>
      <div className="mt-2.5 flex gap-2">
        {REGIMES.map((r) => <Pill key={r} active={regime === r} onClick={() => setRegime(r)}>{r}</Pill>)}
      </div>
      <Button full className="mt-5" onClick={async () => { await updatePrefs({ aliments_aimes: aimes, aliments_evites: evites, regime }); onClose(); }}>Enregistrer</Button>
    </div>
  );
}

function EditBudgetSheet({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const updateBudget = useMutation(api.users.updateBudget);
  const [budget, setBudget] = useState(profile.budget);
  const [conservation, setConservation] = useState(profile.conservation);
  const [tempsCuisine, setTempsCuisine] = useState(profile.temps_cuisine);
  return (
    <div>
      <p className="text-[13px] font-semibold text-ink">Budget hebdomadaire</p>
      <p className="mt-1 text-[20px] font-bold text-primary">{formatFcfa(budget)}</p>
      <input type="range" min="2000" max="20000" step="500" value={budget} onChange={(e) => setBudget(Number(e.target.value))}
        className="range-slider mt-3 w-full" style={{ background: "linear-gradient(to right, #1A6B3C " + ((budget - 2000) / 18000 * 100) + "%, #EAEAEA " + ((budget - 2000) / 18000 * 100) + "%" }} />
      <p className="mt-6 text-[13px] font-semibold text-ink">Conservation</p>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {CONSERVATION_OPTS.map((c) => (
          <button key={c.id} onClick={() => setConservation(c.id)}
            className={"tap-scale flex flex-col items-center gap-1.5 rounded-card border-2 py-3.5 " + (conservation === c.id ? "border-primary bg-primary/10" : "border-black/5 bg-white")}>
            <span className="text-[20px]">{c.emoji}</span><span className="text-[11.5px] font-medium text-ink">{c.id}</span>
          </button>
        ))}
      </div>
      <p className="mt-6 text-[13px] font-semibold text-ink">Temps de cuisine</p>
      <div className="mt-2.5 flex gap-2">
        {TEMPS_CUISINE.map((t) => <Pill key={t} active={tempsCuisine === t} onClick={() => setTempsCuisine(t)}>{t}</Pill>)}
      </div>
      <Button full className="mt-6" onClick={async () => { await updateBudget({ budget, conservation, temps_cuisine: tempsCuisine }); onClose(); }}>Enregistrer</Button>
    </div>
  );
}

function EditNomSheet({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const updateName = useMutation(api.users.updateName);
  const [nom, setNom] = useState(profile.nom);
  return (
    <div className="flex flex-col gap-3.5">
      <Input placeholder="Nom complet" value={nom} onChange={(e) => setNom(e.target.value)} required />
      <Button full onClick={async () => { await updateName({ nom }); onClose(); }}>Enregistrer</Button>
    </div>
  );
}
