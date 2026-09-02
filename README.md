# 🥗 Nutrika

Application web (PWA) de planification de repas hebdomadaires personnalisés, axée sur des aliments et plats locaux d'Afrique de l'Ouest francophone.

Nutrika définit un plan alimentaire sur 7 jours adapté à chaque utilisateur·rice — son objectif (perte de poids, prise de masse, maintien), ses préférences alimentaires, sa ville, son budget et son mode de vie.

---

## 🛠 Stack technique

| Couche | Technologie |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion |
| UI | shadcn/ui |
| Backend / Base de données | Convex (serverless, temps réel) |
| Authentification | @convex-dev/auth (email + mot de passe) |
| Intelligence artificielle | DeepSeek API (définition des plans alimentaires) |
| Paiements | GeniusPay (Mixx by Yas, Moov Money, Wave, Carte) |
| Emails | Resend (réinitialisation mot de passe, notifications) |
| PWA | Service Worker, Web App Manifest |

---

## 📁 Structure du projet

```
├── src/
│   ├── App.tsx                  # Routeur principal, providers, guards
│   ├── main.tsx                 # Point d'entrée React
│   ├── index.css                # Styles globaux, variables CSS, Tailwind
│   │
│   ├── convex/                  # Backend Convex (serverless)
│   │   ├── schema.ts            # Schéma de la base de données
│   │   ├── auth.ts              # Configuration auth (email/password)
│   │   ├── users.ts             # Profils utilisateurs, onboarding
│   │   ├── menus.ts             # Définition de plans par DeepSeek IA
│   │   ├── payments.ts          # Intégration GeniusPay
│   │   ├── admin.ts             # Statistiques admin, rôles, notifications
│   │   ├── suivi.ts             # Suivi de poids et progression
│   │   ├── http.ts              # Routes HTTP (webhook GeniusPay)
│   │   ├── internal.ts          # Fonctions internes
│   │   ├── shared.ts            # Constantes partagées
│   │   ├── refs.ts              # Références de fonctions
│   │   └── lib/
│   │       └── menu.ts          # Données d'aliments locaux, fallback
│   │
│   ├── screens/                 # Écrans de l'application
│   │   ├── Landing.tsx          # Page marketing publique
│   │   ├── AuthScreens.tsx      # Connexion, mot de passe oublié
│   │   ├── Inscription.tsx      # Création de compte
│   │   ├── Onboarding.tsx       # Onboarding en 7 étapes
│   │   ├── Paiement.tsx         # Page de paiement (10 000 FCFA)
│   │   ├── AppScreens.tsx       # Dashboard, menus, recettes, courses, etc.
│   │   └── Admin.tsx            # Panneau administrateur
│   │
│   ├── components/
│   │   └── ui.tsx               # Composants UI partagés
│   │
│   └── lib/
│       ├── types.ts             # Types TypeScript
│       └── constants.ts         # Constantes de l'app (FAQ, etc.)
│
├── public/
│   ├── manifest.json            # Manifest PWA
│   ├── sw.js                    # Service Worker
│   └── *.png                    # Icônes PWA
│
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── convex.json
```

---

## 🚀 Installation locale

### Prérequis

- [Node.js](https://nodejs.org/) >= 18
- [Bun](https://bun.sh/) (recommandé) ou npm
- Un compte [Convex](https://convex.dev) (plan gratuit disponible)
- Une clé API [DeepSeek](https://platform.deepseek.com)
- Un compte [GeniusPay](https://geniuspay.ci) (pour les paiements)
- Un compte [Resend](https://resend.com) (pour les emails)

### Étapes

```bash
# 1. Cloner le repository
git clone https://github.com/VOTRE_USERNAME/nutrika.git
cd nutrika

# 2. Installer les dépendances
bun install

# 3. Initialiser Convex
bunx convex dev
# (Suis les instructions pour créer/connecter ton projet Convex)

# 4. Configurer les variables d'environnement
# Crée un fichier .env.local à la racine avec les clés suivantes :
```

#### Variables d'environnement requises

Crée un fichier `.env.local` à la racine du projet :

```env
# Convex (remplies automatiquement par `bunx convex dev`)
VITE_CONVEX_URL=https://xxxx-xxxx.convex.cloud
CONVEX_DEPLOYMENT=dev:xxxx-xxxx

# DeepSeek — IA pour la définition des plans alimentaires
DEEPSEEK_API_KEY=sk-votre-cle-deepseek

# GeniusPay — Agrégateur de paiements
GENIUSPAY_API_KEY=pk_live_votre-cle-publique
GENIUSPAY_API_SECRET=sk_live_votre-cle-secrete
GENIUSPAY_WEBHOOK_SECRET=whsec_votre-secret-webhook

# Resend — Envoi d'emails
RESEND_API_KEY=re_votre-cle-resend
```

**⚠️ Important :** Les clés `DEEPSEEK_API_KEY`, `GENIUSPAY_API_KEY`, `GENIUSPAY_API_SECRET`, `GENIUSPAY_WEBHOOK_SECRET` et `RESEND_API_KEY` doivent être ajoutées comme **variables d'environnement Convex** (dashboard Convex → Settings → Environment Variables), car elles sont lues côté serveur via `process.env.*`.

```bash
# 5. Lancer le développement
bun run dev
```

---

## 🌐 Déploiement

### Frontend (Vite)

```bash
# Build de production
bun run build

# Le dossier dist/ est prêt à être déployé
```

### Backend (Convex)

```bash
# Déployer les fonctions Convex en production
bunx convex deploy
```

### Variables d'environnement en production

Configure les mêmes variables dans ton dashboard Convex (Settings → Environment Variables) pour l'environnement de production.

Pour GeniusPay, configure l'URL de webhook dans ton dashboard GeniusPay :
```
https://<ton-projet>.convex.site/geniuspay-webhook
```

---

## 💰 Modèle économique

- **Prix unique** : 10 000 FCFA (paiement unique)
- **Moyens de paiement** : Mixx by Yas, Moov Money, Wave, Carte bancaire
- **Paiement obligatoire** avant d'accéder au plan alimentaire
- Codes promo disponibles (création via le panneau admin)

---

## 🔐 Compte admin

Le premier compte inscrit est automatiquement administrateur. L'admin peut :
- Voir les statistiques en temps réel (inscriptions, plans, revenus)
- Gérer les utilisateurs (activer/désactiver, changer de rôle)
- Créer et envoyer des notifications ciblées
- Gérer les codes promo

---

## 📱 Fonctionnalités principales

### Profil « Manque de temps »
- Mode pause déjeuner hors domicile (recommandations de choix au lieu de recettes)
- Recettes express pour le soir (15-20 min max)
- Liste de courses auto-générée
- Mode batch cooking (préparation weekend pour couvrir la semaine)
- Suivi simplifié avec portions visuelles

### Profil « Sportif encadré »
- Objectif sportif : prise de masse, perte de gras, maintien
- Calendrier d'entraînement (jours de séance vs repos)
- Recommandations pré/post-entraînement
- Plans adaptés (plus de glucides/protéines les jours de séance)

### PWA
- Installation sur l'écran d'accueil (iOS / Android)
- Fonctionnement hors ligne pour les pages déjà visitées
- Notifications push (configurables)

---

## 📄 Licence

Projet privé — Tous droits réservés.

---

## 📧 Contact

Pour toute question : contact@nutrika.food
