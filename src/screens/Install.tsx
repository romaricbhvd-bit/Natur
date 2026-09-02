import { useState } from "react";
import { Button, Sheet } from "../components/ui";
import { INSTALL_STEPS } from "../lib/constants";

export function InstallSheet({ open, onClose, deferredPrompt }: { open: boolean; onClose: () => void; deferredPrompt: any }) {
  const [platform, setPlatform] = useState<string | null>(null);
  function close() { setPlatform(null); onClose(); }

  async function tryNativeInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        setPlatform(null);
        onClose();
        return;
      }
    }
    setPlatform("android");
  }

  return (
    <Sheet open={open} onClose={close} title="Installer l'application Nutrika">
      {!platform ? (
        <div className="flex flex-col gap-3">
          <p className="text-[13.5px] text-ink-secondary">Choisis ton téléphone pour voir les étapes d'installation.</p>
          <button onClick={tryNativeInstall} className="tap-scale flex items-center justify-between rounded-card border-2 border-black/5 bg-white p-4 text-left">
            <span className="flex items-center gap-2.5 text-[14.5px] font-bold text-ink"><span className="text-[20px]">🤖</span> Android (Chrome)</span>
            <span className="text-ink-secondary">→</span>
          </button>
          <button onClick={() => setPlatform("ios")} className="tap-scale flex items-center justify-between rounded-card border-2 border-black/5 bg-white p-4 text-left">
            <span className="flex items-center gap-2.5 text-[14.5px] font-bold text-ink"><span className="text-[20px]">📱</span> iOS (iPhone)</span>
            <span className="text-ink-secondary">→</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <button onClick={() => setPlatform(null)} className="text-left text-[13px] font-semibold text-primary">← Choisir un autre téléphone</button>
          <p className="text-[13.5px] font-bold text-ink">{platform === "ios" ? "Sur iPhone (Safari)" : "Sur Android (Chrome)"}</p>
          <ol className="flex flex-col gap-3">
            {INSTALL_STEPS[platform].map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[12px] font-bold text-primary">{i + 1}</span>
                <span className="text-[13.5px] leading-relaxed text-ink">{s}</span>
              </li>
            ))}
          </ol>
          <Button full onClick={close}>J'ai compris</Button>
        </div>
      )}
    </Sheet>
  );
}

export function InstallToast({ onOpen, onDismiss }: { onOpen: () => void; onDismiss: () => void }) {
  return (
    <div className="fade-in fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <button onClick={onOpen} className="tap-scale flex w-full max-w-[400px] items-center gap-3 rounded-card bg-ink px-4 py-3 text-left text-white shadow-soft">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-[16px]">📲</span>
        <span className="flex-1">
          <span className="block text-[13px] font-bold">Installe l'application Nutrika</span>
          <span className="block text-[11.5px] text-white/70">Accède à ton menu plus vite, depuis ton écran d'accueil</span>
        </span>
        <span onClick={(e) => { e.stopPropagation(); onDismiss(); }} className="shrink-0 px-1 text-[15px] text-white/60">✕</span>
      </button>
    </div>
  );
}
