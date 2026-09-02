import { useState, type ReactNode, type InputHTMLAttributes, type ButtonHTMLAttributes } from "react";
import type { Meal, DayPlan } from "../convex/shared";
import { JOURS, JOURS_SHORT, TYPE_ICON, TYPE_LABEL } from "../lib/constants";

/* ---------------- Buttons & inputs ---------------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "danger-outline";
  full?: boolean;
};
export function Button({ children, onClick, variant = "primary", full, disabled, type = "button", className = "", ...rest }: ButtonProps) {
  const base = "tap-scale rounded-button py-3.5 px-5 text-[15px] font-semibold focus:outline-none transition-colors flex items-center justify-center gap-1.5 ";
  const styles: Record<string, string> = {
    primary: "bg-primary text-white disabled:opacity-50",
    outline: "border-2 border-primary text-primary bg-white disabled:opacity-50",
    "danger-outline": "border-2 border-red-400 text-red-500 bg-white",
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={base + styles[variant] + (full ? " w-full" : "") + " " + className} {...rest}>
      {children}
    </button>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={"w-full rounded-input border border-black/10 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink-secondary/70 focus:border-primary focus:outline-none transition-colors " + (props.className || "")} />;
}

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims = { sm: 32, md: 48, lg: 64 }[size];
  const txt = { sm: "text-[15px]", md: "text-[20px]", lg: "text-[26px]" }[size];
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex items-center justify-center rounded-full bg-primary" style={{ width: dims, height: dims }}>
        <span style={{ fontSize: dims * 0.45 }}>🌿</span>
      </div>
      <span className={"font-bold tracking-tight text-primary " + txt}>Nutrika</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-3 px-5 pb-2 pt-6">
      <div className="flex gap-3">
        {onBack && (
          <button onClick={onBack} className="tap-scale mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink">←</button>
        )}
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-0.5 text-[13px] text-ink-secondary">{subtitle}</p>}
        </div>
      </div>
      {right}
    </header>
  );
}

/* ---------------- Navigation ---------------- */

export function BottomNav({ screen, go }: { screen: string; go: (s: string) => void }) {
  const tabs = [
    { id: "dashboard", label: "Accueil", icon: "🏠" },
    { id: "menu", label: "Plan", icon: "📅" },
    { id: "courses", label: "Courses", icon: "🛒" },
    { id: "suivi", label: "Suivi", icon: "📊" },
    { id: "profil", label: "Profil", icon: "👤" },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-app items-stretch border-t border-black/5 bg-white/95 backdrop-blur px-1 lg:hidden">
      {tabs.map((t) => {
        const active = screen === t.id;
        return (
          <button key={t.id} onClick={() => go(t.id)} className="tap-scale relative flex flex-1 flex-col items-center gap-1 py-2.5">
            {active && <div className="absolute top-0.5 h-0.5 w-8 rounded-full bg-primary" />}
            <span style={{ fontSize: 20, filter: active ? "none" : "grayscale(60%) opacity(0.7)" }}>{t.icon}</span>
            <span className={"text-[10.5px] font-medium " + (active ? "text-primary" : "text-ink-secondary")}>{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Sidebar({ screen, go, isAdmin }: { screen: string; go: (s: string) => void; isAdmin: boolean }) {
  const tabs = [
    { id: "dashboard", label: "Accueil", icon: "🏠" },
    { id: "menu", label: "Plan", icon: "📅" },
    { id: "courses", label: "Courses", icon: "🛒" },
    { id: "batch_cooking", label: "Batch Cooking", icon: "🍳" },
    { id: "suivi", label: "Suivi", icon: "📊" },
    { id: "profil", label: "Profil", icon: "👤" },
  ];
  return (
    <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-black/5 lg:bg-white lg:px-4 lg:py-6">
      <div>
        <div className="flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[15px]">🌿</div>
          <span className="text-[15px] font-bold text-primary">Nutrika</span>
        </div>
        <nav className="mt-8 flex flex-col gap-1">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => go(t.id)}
              className={"tap-scale flex items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-[13.5px] font-semibold " + (screen === t.id ? "bg-primary/10 text-primary" : "text-ink-secondary")}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
          {isAdmin && (
            <button onClick={() => go("admin")} className="tap-scale mt-3 flex items-center gap-2.5 rounded-input border border-black/10 px-3 py-2.5 text-left text-[13.5px] font-semibold text-ink-secondary">
              <span>🛠</span>Panneau admin
            </button>
          )}
        </nav>
      </div>
      <button onClick={() => go("logout")} className="tap-scale flex items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-[13.5px] font-semibold text-ink-secondary">⎋ Se déconnecter</button>
    </aside>
  );
}

/* ---------------- Sheet ---------------- */

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  return (
    <div className={"fixed inset-0 z-50 flex items-end justify-center " + (open ? "" : "pointer-events-none")}>
      <div onClick={onClose} className={"sheet-backdrop absolute inset-0 bg-black/40 " + (open ? "opacity-100" : "opacity-0")} />
      <div className={"sheet-panel relative z-10 w-full max-w-app max-h-[85dvh] overflow-y-auto rounded-t-[24px] bg-white px-5 pb-8 pt-4 shadow-soft " + (open ? "translate-y-0" : "translate-y-full")}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-black/10" />
        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[17px] font-bold text-ink">{title}</h2>
            <button onClick={onClose} className="tap-scale rounded-full p-1.5 text-ink-secondary hover:bg-black/5">✕</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/* ---------------- Menu pieces ---------------- */

export function DaySelector({ active, onChange }: { active: string; onChange: (j: string) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto px-5 py-1">
      {JOURS.map((j) => {
        const isActive = j === active;
        return (
          <button key={j} onClick={() => onChange(j)}
            className={"tap-scale shrink-0 rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-colors " + (isActive ? "bg-primary text-white" : "text-ink-secondary")}>
            {JOURS_SHORT[j]}
          </button>
        );
      })}
    </div>
  );
}

export function MealCard({ meal, onToggle, onOpen, index }: { meal: Meal; onToggle: (id: string) => void; onOpen: (id: string) => void; index: number }) {
  return (
    <div className="anim-in rounded-card bg-surface p-4 shadow-soft cursor-pointer" style={{ animationDelay: index * 0.05 + "s" }} onClick={() => onOpen(meal.id)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-ink-secondary">
            <span>{TYPE_ICON[meal.type]} {TYPE_LABEL[meal.type]}</span>
            <span>⏱ {meal.temps_preparation}</span>
          </div>
          <h3 className="mt-1.5 text-[15px] font-bold leading-snug text-ink">{meal.nom}</h3>
          <p className="mt-1 line-clamp-1 text-[12.5px] text-ink-secondary">{meal.bienfaits[0]?.titre}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[10.5px] font-semibold text-primary">{meal.calories_approx} kcal</span>
            <span className="text-[12px] font-semibold text-primary">Voir la recette →</span>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(meal.id); }}
          className={"tap-scale flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 " + (meal.prepared ? "border-success bg-success text-white pulse-once" : "border-black/10 bg-white text-transparent")}>
          ✓
        </button>
      </div>
    </div>
  );
}

export function JuiceCard({ nom }: { nom: string }) {
  return (
    <div className="anim-in flex items-center gap-3 rounded-card border-l-4 border-gold bg-surface p-4 shadow-soft" style={{ animationDelay: "0.16s" }}>
      <span className="text-[22px] leading-none">🥤</span>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gold">Jus du jour</p>
        <p className="mt-0.5 text-[14px] font-bold text-ink">{nom}</p>
      </div>
    </div>
  );
}

export function StreakCard({ prepared, total }: { prepared: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((prepared / total) * 100);
  return (
    <div className="anim-in rounded-card bg-surface p-4 shadow-soft" style={{ animationDelay: "0.2s" }}>
      <p className="text-[13.5px] font-semibold text-ink">🔥 {prepared} repas préparés cette semaine</p>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-light transition-all duration-700 ease-out" style={{ width: pct + "%" }} />
      </div>
    </div>
  );
}

export function CalorieRing({ consumed, target }: { consumed: number; target: number }) {
  const SIZE = 220, CENTER = 110, R = 92, STROKE = 15;
  const C = 2 * Math.PI * R;
  const ARC_MAX = C * 0.8;
  const remaining = target - consumed;
  const exceeded = remaining < 0;
  const reached = consumed >= target;
  const pct = Math.min(consumed / target, 1);
  const filled = ARC_MAX * pct;
  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} viewBox={"0 0 " + SIZE + " " + SIZE}>
        <defs>
          <linearGradient id="calGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A6B3C" /><stop offset="100%" stopColor="#2D9B5A" />
          </linearGradient>
        </defs>
        <circle cx={CENTER} cy={CENTER} r={R} fill="none" stroke="#EAEAEA" strokeWidth={STROKE} strokeLinecap="round"
          strokeDasharray={ARC_MAX + " " + (C - ARC_MAX)} transform={"rotate(126 " + CENTER + " " + CENTER + ")"} />
        <circle cx={CENTER} cy={CENTER} r={R} fill="none" stroke="url(#calGrad)" strokeWidth={STROKE} strokeLinecap="round"
          strokeDasharray={ARC_MAX + " " + (C - ARC_MAX)} strokeDashoffset={ARC_MAX - filled}
          style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
          transform={"rotate(126 " + CENTER + " " + CENTER + ")"} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        {reached ? (
          <p className="text-[15px] font-bold leading-snug text-primary">🎯 Objectif atteint !</p>
        ) : (
          <>
            <p className="text-[28px] font-bold leading-none text-ink">{consumed}<span className="text-[13px] font-semibold text-ink-secondary"> kcal</span></p>
            <p className="mt-1 text-[11.5px] text-ink-secondary">consommées</p>
            {exceeded ? (
              <p className="mt-2 text-[12.5px] font-semibold text-gold">Objectif dépassé de {Math.abs(remaining)} kcal</p>
            ) : (
              <p className="mt-2 text-[12.5px] font-semibold text-ink-secondary">{remaining} kcal restantes</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function MacroBar({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
  const pct = Math.min((value / target) * 100, 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-[11.5px]">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-ink-secondary">{value}g / {target}g</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: pct + "%", backgroundColor: color }} />
      </div>
    </div>
  );
}

export function WeightChart({ data }: { data: { date: string; poids: number }[] }) {
  if (data.length === 0) return null;
  const W = 380, H = 160, PAD = 24;
  const poids = data.map((d) => d.poids);
  const min = Math.min(...poids) - 1.5, max = Math.max(...poids) + 1.5;
  const x = (i: number) => PAD + (i / (data.length - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - ((v - min) / (max - min)) * (H - PAD * 2);
  const points = data.map((d, i) => x(i) + "," + y(d.poids)).join(" ");
  return (
    <svg width="100%" viewBox={"0 0 " + W + " " + H} className="overflow-visible">
      <polyline points={points} fill="none" stroke="#1A6B3C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.poids)} r="3.5" fill="#1A6B3C" />
      ))}
      {data.map((d, i) => (
        <text key={i} x={x(i)} y={H - 4} fontSize="9" fill="#666" textAnchor="middle">
          {new Date(d.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}
        </text>
      ))}
    </svg>
  );
}

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div>
      {items.map((it, i) => (
        <div key={i} className="border-b border-black/5 last:border-none">
          <button onClick={() => setOpenIdx(openIdx === i ? null : i)} className="flex w-full items-center justify-between gap-3 py-4 text-left">
            <span className="text-[14px] font-semibold text-ink">{it.q}</span>
            <span className={"text-ink-secondary transition-transform " + (openIdx === i ? "rotate-180" : "")}>▾</span>
          </button>
          {openIdx === i && <p className="pb-4 text-[13px] leading-relaxed text-ink-secondary">{it.a}</p>}
        </div>
      ))}
    </div>
  );
}

export function Pill({ active, onClick, children, tone = "primary" }: { active: boolean; onClick: () => void; children: ReactNode; tone?: "primary" | "danger" }) {
  return (
    <button type="button" onClick={onClick}
      className={"tap-scale rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors " +
        (active && tone === "primary" ? "border-primary bg-primary/10 text-primary " : "") +
        (active && tone === "danger" ? "border-red-400 bg-red-50 text-red-500 " : "") +
        (!active ? "border-black/10 text-ink-secondary" : "")}>
      {children}
    </button>
  );
}

/* ---------------- Admin pieces ---------------- */

export function MiniBarChart({ data, color = "#1A6B3C" }: { data: number[]; color?: string }) {
  if (data.length === 0) return <div className="h-[90px] w-full rounded-card bg-track/50" />;
  const W = 320, H = 90, max = Math.max(...data, 1);
  const bw = W / data.length - 4;
  return (
    <svg width="100%" viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none">
      {data.map((v, i) => {
        const h = (v / max) * (H - 6);
        return <rect key={i} x={i * (bw + 4)} y={H - h} width={bw} height={h} rx="2.5" fill={color} opacity={i === data.length - 1 ? 1 : 0.55} />;
      })}
    </svg>
  );
}

export function AdminStatCard({ label, value, sub, icon }: { label: string; value: string | number; sub?: string; icon: string }) {
  return (
    <div className="rounded-card border border-admin-line bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-medium text-ink-secondary">{label}</p>
          <p className="mt-1.5 text-[22px] font-bold text-admin-ink">{value}</p>
          {sub && <p className="mt-0.5 text-[11.5px] text-ink-secondary">{sub}</p>}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-[16px]">{icon}</div>
      </div>
    </div>
  );
}

/* ---------------- Loading (menu generation) ---------------- */

export function MenuLoading({ title = "On prépare ton menu personnalisé…", subtitle = "Quelques secondes, on analyse tes réponses" }: { title?: string; subtitle?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
      <div className="anim-in flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-[28px]">🧠</div>
      <h1 className="anim-in mt-5 text-[19px] font-bold text-ink">{title}</h1>
      <p className="anim-in mt-1.5 text-[13px] text-ink-secondary">{subtitle}</p>
      <div className="mt-8 flex w-full max-w-[280px] flex-col gap-3">
        {["Analyse de ton objectif", "Analyse de tes préférences alimentaires", "Calibrage selon ton budget", "Génération de ton menu de la semaine"].map((s, i) => (
          <div key={s} className="flex items-center gap-3 text-left">
            <span className={"flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " + (i < 3 ? "bg-success text-white" : "bg-primary text-white")}>✓</span>
            <span className="text-[13.5px] font-semibold text-ink">{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
