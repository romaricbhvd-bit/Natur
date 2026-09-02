import { useState, type FormEvent } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Button, Input, PageHeader } from "../components/ui";
import { formatFcfa, PRIX_NUTRIKA } from "../lib/constants";

type PayMethod = "mixx_yas" | "moov_money" | "wave" | "carte";

const METHOD_OPTIONS: { id: PayMethod; label: string; icon: string; color: string }[] = [
  { id: "mixx_yas", label: "Mixx by Yas", icon: "📱", color: "#FFC300" },
  { id: "moov_money", label: "Moov Money", icon: "📱", color: "#0066CC" },
  { id: "wave", label: "Wave", icon: "📱", color: "#1FC5DB" },
  { id: "carte", label: "Carte bancaire", icon: "💳", color: "#1A6B3C" },
];

export function PaiementScreen({ onPaid }: { onPaid: () => void }) {
  const initPayment = useAction(api.payments.initPayment);
  const applyPromoCode = useMutation(api.payments.applyPromoCode);

  const [method, setMethod] = useState<PayMethod | null>(null);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoDiscount, setPromoDiscount] = useState<number | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"method" | "details" | "processing" | "success">("method");

  const amount = promoDiscount !== null ? Math.round(PRIX_NUTRIKA * (1 - promoDiscount / 100)) : PRIX_NUTRIKA;

  async function verifyPromo() {
    if (!promoCode.trim()) return;
    setPromoError(null);
    try {
      const result = await applyPromoCode({ code: promoCode.trim() });
      setPromoDiscount(result.remise_pct);
    } catch (err: any) {
      setPromoError(err.message || "Code promo invalide");
      setPromoDiscount(null);
    }
  }

  async function handlePay(e: FormEvent) {
    e.preventDefault();
    if (!method) return;
    setLoading(true);
    setError(null);

    try {
      const result = await initPayment({
        montant: amount,
        methode: method,
        promo_code: promoCode.trim() || undefined,
        email: email || undefined,
        phone: phone || undefined,
      });

      if (result.free) {
        setStep("success");
        setTimeout(onPaid, 1200);
        return;
      }

      // Redirect to GeniusPay hosted checkout page
      if (result.checkout_url || result.payment_url) {
        window.location.href = result.checkout_url || result.payment_url;
      } else {
        setStep("processing");
        setError("Redirection en cours… Si rien ne se passe, recharge la page.");
      }
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'initialisation du paiement.");
      setLoading(false);
    }
  }

  if (step === "success") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
        <div className="anim-in flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-[36px]">✅</div>
        <h1 className="anim-in mt-6 text-[22px] font-bold text-ink">Paiement confirmé !</h1>
        <p className="anim-in mt-2 text-[14px] text-ink-secondary">Ton plan personnalisé est en cours de finalisation…</p>
        <div className="anim-in mt-8 flex w-full max-w-[240px] gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
              <div className="h-full animate-pulse rounded-full bg-primary" style={{ animationDelay: i * 0.2 + "s" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (step === "processing") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
        <div className="anim-in flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-[28px] pulse-once">⏳</div>
        <h1 className="anim-in mt-5 text-[19px] font-bold text-ink">Vérification du paiement…</h1>
        <p className="anim-in mt-1.5 text-[13px] text-ink-secondary">On confirme ton paiement, patiente un instant</p>
        <div className="anim-in mt-6 flex w-full max-w-[240px] gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
              <div className="h-full animate-pulse rounded-full bg-primary" style={{ animationDelay: i * 0.2 + "s" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-10 lg:mx-auto lg:max-w-[520px]">
      <PageHeader title="Finalise ton accès" subtitle={`Paiement de ${formatFcfa(amount)} — accès complet`} />

      <div className="mx-5 mt-4 rounded-card bg-surface p-4 text-center shadow-soft">
        <p className="text-[13px] font-semibold text-ink-secondary">Montant à payer</p>
        <p className="mt-1 text-[28px] font-bold text-ink">{formatFcfa(amount)}</p>
        {promoDiscount !== null && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="rounded-full bg-success/10 px-3 py-1 text-[12px] font-semibold text-success">- {promoDiscount}% avec le code {promoCode}</span>
          </div>
        )}
      </div>

      {/* Promo code */}
      <div className="mx-5 mt-4">
        <p className="mb-2 text-[12.5px] font-semibold text-ink-secondary">Code promo</p>
        <div className="flex gap-2">
          <Input
            placeholder="Ton code promo"
            value={promoCode}
            onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setPromoDiscount(null); }}
            className="text-[13px]"
          />
          <Button variant="outline" className="shrink-0" onClick={verifyPromo}>Appliquer</Button>
        </div>
        {promoError && <p className="mt-1.5 text-[12px] text-danger">{promoError}</p>}
      </div>

      {/* Payment method */}
      <div className="mx-5 mt-6">
        <p className="mb-3 text-[13px] font-semibold text-ink">Choisis ton moyen de paiement</p>
        <div className="grid grid-cols-2 gap-2">
          {METHOD_OPTIONS.map((m) => (
            <button key={m.id} onClick={() => setMethod(m.id)}
              className={"tap-scale flex items-center gap-3 rounded-card border-2 p-3.5 text-left transition-colors " +
                (method === m.id ? "border-primary bg-primary/10" : "border-black/5 bg-white")}>
              <span className="text-[20px]">{m.icon}</span>
              <span className="text-[13px] font-semibold text-ink">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Details form */}
      {method && (
        <form onSubmit={handlePay} className="mx-5 mt-6 flex flex-col gap-4">
          {(method === "mixx_yas" || method === "moov_money" || method === "wave") && (
            <div>
              <p className="mb-2 text-[12.5px] font-semibold text-ink-secondary">Numéro de téléphone</p>
              <Input
                type="tel"
                placeholder="+228 XX XX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                autoComplete="tel"
              />
            </div>
          )}
          <div>
            <p className="mb-2 text-[12.5px] font-semibold text-ink-secondary">Email (pour la confirmation)</p>
            <Input
              type="email"
              placeholder="ton@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {error && <p className="text-center text-[12.5px] font-medium text-danger">{error}</p>}

          <Button type="submit" full disabled={loading}>
            {loading ? "Redirection vers GeniusPay…" : `Payer ${formatFcfa(amount)}`}
          </Button>
          <p className="text-center text-[11px] text-ink-secondary">Paiement sécurisé par GeniusPay</p>
        </form>
      )}
    </div>
  );
}
