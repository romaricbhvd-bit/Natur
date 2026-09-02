import { useEffect, useRef, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { api } from "./convex/_generated/api";
import { BottomNav, Sidebar } from "./components/ui";
import type { OnboardingAnswers, Screen } from "./lib/types";
import { LandingScreen } from "./screens/Landing";
import { ForgotPasswordScreen, LoginScreen, ResetPasswordScreen } from "./screens/AuthScreens";
import { AnalyseScreen, OnboardingScreen } from "./screens/Onboarding";
import { InscriptionScreen } from "./screens/Inscription";
import { PaiementScreen } from "./screens/Paiement";
import {
  AbonnementScreen,
  CoursesScreen,
  BatchCookingScreen,
  DashboardScreen,
  MenuScreen,
  ProfilScreen,
  RecetteScreen,
  SuiviScreen,
} from "./screens/AppScreens";
import { AdminBar, AdminScreen } from "./screens/Admin";
import { InstallSheet, InstallToast } from "./screens/Install";

const PRE_AUTH_SCREENS: Screen[] = ["landing", "login", "forgot", "reset", "onboarding", "analyse", "inscription", "paiement"];
const NAV_SCREENS: Screen[] = ["dashboard", "menu", "suivi", "profil", "abonnement", "courses", "batch_cooking"];

export default function App() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useAuthActions();
  const profile = useQuery(api.users.me);
  const menu = useQuery(api.menus.current);
  const mensurations = useQuery(api.suivi.mensurations);

  const generateMenu = useAction(api.menus.generateMenu);
  const toggleMeal = useMutation(api.menus.toggleMeal);
  const addMensuration = useMutation(api.suivi.addMensuration);

  const [screen, setScreenRaw] = useState<Screen>("landing");
  const [answers, setAnswers] = useState<OnboardingAnswers | null>(null);
  const [selectedMealId, setSelectedMealId] = useState<string | null>(null);
  const [resetCode, setResetCode] = useState<string | null>(null);
  const [showInstallToast, setShowInstallToast] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [profileMissing, setProfileMissing] = useState(false);
  const wasAuthRef = useRef(false);
  const generatingRef = useRef(false);

  function go(s: string) {
    if (s === "logout") {
      signOut();
      setScreenRaw("landing");
      setAnswers(null);
      return;
    }
    setScreenRaw(s as Screen);
    window.scrollTo({ top: 0 });
  }

  // Password-reset links arrive as ?code=… on the root URL.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      setResetCode(code);
      setScreenRaw("reset");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  // Capture the native install prompt for Android/Chrome.
  useEffect(() => {
    function handler(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e);
    }
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // When a sign-in completes from a pre-auth screen, jump into the app.
  useEffect(() => {
    if (!isAuthenticated) {
      wasAuthRef.current = false;
      return;
    }
    if (wasAuthRef.current) return;
    wasAuthRef.current = true;
    // After inscription, go to paiement if not paid
    setScreenRaw((s) => {
      if (PRE_AUTH_SCREENS.includes(s)) {
        return "dashboard";
      }
      return s;
    });
    setAnswers(null);
    const t = setTimeout(() => setShowInstallToast(true), 2400);
    return () => clearTimeout(t);
  }, [isAuthenticated]);

  // Signed-in account without a profile (aborted onboarding): nudge back in.
  useEffect(() => {
    if (!isAuthenticated) {
      setProfileMissing(false);
      return;
    }
    if (profile === null) {
      const t = setTimeout(() => setProfileMissing(true), 4000);
      return () => clearTimeout(t);
    }
    setProfileMissing(false);
  }, [isAuthenticated, profile]);

  // Generate the weekly menu on first sign-in (or each new week).
  useEffect(() => {
    if (!isAuthenticated || !profile || menu !== null || generatingRef.current) return;
    generatingRef.current = true;
    generateMenu({})
      .catch(() => undefined)
      .finally(() => {
        generatingRef.current = false;
      });
  }, [isAuthenticated, profile, menu, generateMenu]);

  // Non-admins can't open the admin panel.
  useEffect(() => {
    if (screen === "admin" && profile && profile.role !== "admin") setScreenRaw("dashboard");
  }, [screen, profile]);

  // After inscription → redirect to paiement if not paid
  useEffect(() => {
    if (isAuthenticated && profile && !profile.paye && screen === "dashboard") {
      setScreenRaw("paiement");
    }
  }, [isAuthenticated, profile, screen]);

  async function onToggle(mealId: string) {
    try {
      await toggleMeal({ mealId });
    } catch {
      /* query state is reactive; transient errors are ignored */
    }
  }

  async function onAddMensuration(m: { poids: number; activite?: string }) {
    try {
      await addMensuration({ poids: m.poids, activite: m.activite });
    } catch {
      /* handled by the form UI */
    }
  }

  function onLogout() {
    signOut();
    setScreenRaw("landing");
    setAnswers(null);
  }

  // ----- Auth state still loading -----
  if (isLoading) {
    return <LoadingScreen label="Chargement…" />;
  }

  // ----- Signed-out flow -----
  if (!isAuthenticated) {
    if (screen === "login") return <LoginScreen go={go} />;
    if (screen === "forgot") return <ForgotPasswordScreen go={go} />;
    if (screen === "reset" && resetCode) return <ResetPasswordScreen code={resetCode} go={go} />;
    if (screen === "onboarding")
      return (
        <OnboardingScreen
          onComplete={(a) => {
            setAnswers(a);
            go("analyse");
          }}
        />
      );
    if (screen === "analyse") return <AnalyseScreen go={go} />;
    if (screen === "inscription") return answers ? <InscriptionScreen answers={answers} /> : <OnboardingScreen
      onComplete={(a) => {
        setAnswers(a);
        go("analyse");
      }}
    />;
    return <LandingScreen go={go} />;
  }

  // ----- Authenticated: wait for profile & menu -----
  if (isAuthenticated && profile === undefined) {
    return <LoadingScreen label="Chargement de ton profil…" />;
  }
  if (isAuthenticated && profile === null) {
    if (profileMissing) {
      return (
        <OnboardingScreen
          onComplete={(a) => {
            setAnswers(a);
            go("analyse");
          }}
        />
      );
    }
    return <LoadingScreen label="Préparation de ton profil…" />;
  }

  // Payment gate: if profile exists but not paid, show payment screen
  if (isAuthenticated && profile && !profile.paye) {
    if (screen === "paiement" || screen === "admin") {
      if (screen === "admin" && profile.role === "admin") {
        return <AdminScreen go={go} />;
      }
      return <PaiementScreen onPaid={() => {
        // After payment, go to dashboard (menu will be generated)
        go("dashboard");
      }} />;
    }
    // If user navigates to dashboard/menu/etc but not paid, redirect to paiement
    if (PRE_AUTH_SCREENS.includes(screen) || NAV_SCREENS.includes(screen)) {
      return <PaiementScreen onPaid={() => go("dashboard")} />;
    }
    return <PaiementScreen onPaid={() => go("dashboard")} />;
  }

  if (isAuthenticated && !menu) {
    return <LoadingScreen label="On définit ton plan personnalisé…" spinner />;
  }

  const p = profile!;
  const m = menu!;
  const isAdmin = p.role === "admin";
  const selectedMeal = m.days.flatMap((d) => d.meals).find((meal) => meal.id === selectedMealId);
  const showNav = NAV_SCREENS.includes(screen);

  // ----- Admin -----
  if (screen === "admin") {
    return <AdminScreen go={go} />;
  }

  // ----- App shell -----
  return (
    <div id="app-shell" className="wide-shell pb-20 lg:pb-0">
      {showInstallToast && (
        <InstallToast
          onOpen={() => {
            setShowInstallToast(false);
            setInstallOpen(true);
          }}
          onDismiss={() => setShowInstallToast(false)}
        />
      )}
      <InstallSheet open={installOpen} onClose={() => setInstallOpen(false)} deferredPrompt={deferredPrompt} />
      <div className="lg:flex">
        <Sidebar screen={screen} go={go} isAdmin={isAdmin} />
        <div className="app-main mx-auto w-full max-w-[430px] lg:max-w-none lg:flex-1 lg:overflow-y-auto lg:min-h-screen">
          {isAdmin && <AdminBar go={go} />}
          <div className="lg:mx-auto lg:max-w-3xl lg:px-8 lg:py-8">
            {screen === "dashboard" && <DashboardScreen profile={p} menu={m} onToggle={onToggle} onOpen={(id) => { setSelectedMealId(id); go("recette"); }} />}
            {screen === "menu" && <MenuScreen menu={m} onToggle={onToggle} onOpen={(id) => { setSelectedMealId(id); go("recette"); }} />}
            {screen === "abonnement" && <AbonnementScreen />}
            {screen === "courses" && <CoursesScreen profile={p} menu={m} />}
            {screen === "batch_cooking" && <BatchCookingScreen menu={m} />}
            {screen === "suivi" && <SuiviScreen profile={p} mensurations={mensurations ?? []} onAddMensuration={onAddMensuration} />}
            {screen === "profil" && <ProfilScreen profile={p} go={go} onLogout={onLogout} />}
            {screen === "recette" && selectedMeal && (
              <RecetteScreen meal={selectedMeal} objectif={p.objectif} onBack={() => go("menu")} onToggle={onToggle} />
            )}
          </div>
          {showNav && <BottomNav screen={screen} go={go} />}
        </div>
      </div>
    </div>
  );
}

function LoadingScreen({ label, spinner = false }: { label: string; spinner?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
      <div className={"anim-in flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-[28px]" + (spinner ? " pulse-once" : "")}>
        {spinner ? "🍲" : "🌿"}
      </div>
      <h1 className="anim-in mt-5 text-[17px] font-bold text-ink">{label}</h1>
      {spinner && (
        <div className="anim-in mt-5 flex w-full max-w-[240px] gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
              <div className="h-full animate-pulse rounded-full bg-primary" style={{ animationDelay: i * 0.2 + "s" }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
