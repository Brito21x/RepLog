<div align="center">
  <img src="assets/logo.png" alt="RepLog Logo" width="96" height="96" />
  <h1>RepLog</h1>
  <p>
    <strong>Offline-First React Native Workout Tracker</strong><br />
    Built with <strong>React Native</strong> and <strong>Expo</strong> for fast, no-nonsense logging of sets, reps, and weights across a <strong>Push / Pull / Legs / Upper Body</strong> split.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React_Native-0.88.1-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" />
    <img src="https://img.shields.io/badge/Expo-~58.1-000020?style=for-the-badge&logo=expo" alt="Expo" />
    <img src="https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/Architecture-Offline--First-16A34A?style=for-the-badge" alt="Offline-First" />
  </p>
</div>

---

## Why I Built RepLog

Most fitness apps on the market are overengineered for what actually matters on the gym floor. Instead of letting you log a set in two seconds, they bury simple weight tracking under paywalls, social feeds, ads, mandatory rest-timer popups, complex routine builders, and slow cloud-dependent screens that stall whenever gym Wi-Fi or mobile signal drops.

Because of that lack of truly simple, fast, and lightweight apps to jot down sets and weights, many lifters—myself included—end up using plain note-taking apps (like Samsung Notes) just to keep things immediate.

**RepLog** was created to bridge that exact gap: **the raw speed and simplicity of a notepad, combined with the structure and insights of a dedicated React Native fitness tracker.**

- **Zero clutter, zero friction:** Open a training day, tap the exercise, adjust reps/weight with `+` / `-` steppers, and log—no multi-step wizards or bloated menus.
- **Instant recall of your last session:** See your last 3 sets right at the top of the screen and copy them with a single tap so you always know what weight you left off at.
- **Built for real gym conditions:** Works seamlessly offline in basements or dead zones, then syncs quietly in the background when connectivity returns.

---

## Overview

**RepLog** is a **React Native** mobile application engineered around an **offline-first architecture** powered by `AsyncStorage` and **Cloud Firestore**. Every logged, repeated, edited, or deleted set is written locally first for immediate UI feedback and persisted across app restarts, then synchronized asynchronously with Firebase using per-machine timestamp caching to keep Firestore reads and writes minimal.

---

## Key Features

- **Structured Training Split (PPL + Upper):** Dedicated **Push**, **Pull**, **Legs**, and **Upper Body** dashboards with global exercise search, daily completed-set badges, and shared exercise tracking across training days (*Lateral Pulldown*, *Bicep Curl*, *Rear Delt Fly*, *Incline Dumbbell Press*, and *Tricep Pushdown*).
- **True Offline-First Sync Engine:**
  - Full offline support for **creating**, **repeating**, **editing**, and **deleting** sets via persistent local queues (`@replog_fila_pendente_v2`, `@replog_fila_edicoes_v1`, `@replog_fila_apagar_v1`).
  - Automatic background reconciliation on app startup, foreground resume (`AppState`), periodic intervals, and manual sync triggers.
  - Per-machine `atualizadoEm` timestamp caching so unchanged exercises require **0 Firestore series reads** on subsequent launches.
- **Fast Set Logging & Last-Workout Recall:**
  - Ergonomic `+` / `-` steppers for repetitions and load (kg), plus an optional note field.
  - **Last Workout** quick-copy strip displaying the last 3 sets of the previous session.
  - Non-intrusive floating confirmation toast and double-tap protection (`guardandoRef`) to prevent accidental duplicate sets.
- **Personal Records (PRs) & Progression Analytics:**
  - Automatic all-time **Personal Record (PR)** detection per machine.
  - Interactive all-time progression chart tracking peak daily weight across every recorded session.
- **Complete Training History:** Chronological daily log grouped by date with split filters (`All`, `Push`, `Pull`, `Legs`, `Upper Body`) and per-exercise filtering, supporting inline editing and deletion.
- **Exercise Illustrations (RepDB):** Visual exercise previews powered by the RepDB dataset with local `AsyncStorage` caching.
- **Persistent Light & Dark Modes:** Carefully tuned light and soft-dark themes persisted across sessions.
- **Native Authentication & OTA Delivery:** Email/password auth, native Google Sign-In (`@react-native-google-signin/google-signin`), and in-app OTA update checks via **EAS Updates**.

---

## Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/login.jpg" alt="Login Screen" width="220" /><br />
      <sub><strong>Authentication</strong><br />Email & Native Google Sign-In</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/home.jpg" alt="Home Screen" width="220" /><br />
      <sub><strong>Home Dashboard</strong><br />PPL + Upper split, search & dark mode</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/push-exercises.jpg" alt="Push Exercises" width="220" /><br />
      <sub><strong>Push Workout</strong><br />Exercise list with RepDB illustrations</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/legs-exercises.jpg" alt="Legs Exercises" width="220" /><br />
      <sub><strong>Legs Workout</strong><br />Daily completed set counters</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/register-set.jpg" alt="Log Set Screen" width="220" /><br />
      <sub><strong>Log Set</strong><br />PR badge, last 3 sets & today's log</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/history.jpg" alt="History Screen" width="220" /><br />
      <sub><strong>Training History</strong><br />Split filters, inline edit & delete</sub>
    </td>
  </tr>
</table>

---

## Architecture & Offline-First Data Flow

RepLog separates UI rendering from persistence and cloud synchronization inside `src/services/treinoService.js`:

1. **Local-First Writes:** Every add, edit, or delete operation writes immediately to `AsyncStorage` queues and updates the in-memory state (`emitirCombinado`), keeping UI updates instantaneous regardless of network state.
2. **Optimistic State Protection:** In-memory optimistic tracking (`seriesOtimistas`, `apagadosOtimistas`, `idsLocalCancelados`) prevents UI flickering or ghost sets while Firestore writes and `onSnapshot` listeners settle.
3. **Quota-Friendly Cloud Sync:** Each machine document stores an `atualizadoEm` timestamp. On app launch, RepLog listens only to the 5 category collections (`push`, `pull`, `legs`, `upper`, `partilhados`) and skips downloading `series` subcollections whose cached timestamp already matches the server.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Mobile Framework** | **React Native** `0.88.1` + **React** `^19.3.1` + **Expo** `~58.1.1` |
| **Navigation** | Expo Router `~58.0.34` (file-based routing) |
| **Backend & Auth** | Firebase `^13.4.0` (Cloud Firestore & Firebase Authentication) |
| **Native Google Auth** | `@react-native-google-signin/google-signin` `^17.0.0` |
| **Local Storage** | `@react-native-async-storage/async-storage` `2.2.0` |
| **OTA Delivery** | `expo-updates` `~58.0.23` (EAS Update) |
| **Exercise Media** | RepDB Exercise Dataset (cached locally via `AsyncStorage`) |

---

## Project Structure

```text
RepLog/
├── assets/                             # App icon & branding assets (logo.png)
├── docs/
│   └── screenshots/                    # README UI screenshots (login, home, push, legs, log, history)
├── app.json                            # Expo app configuration (Android package, plugins, OTA updates)
├── eas.json                            # EAS Build & Update profiles (development, preview, production)
├── package.json                        # Dependencies and npm scripts
└── src/
    ├── app/                            # Expo Router file-based navigation
    │   ├── _layout.js                  # Root layout & global context providers
    │   ├── index.js                    # Home route (/)
    │   ├── login.js                    # Login route (/login)
    │   ├── registo.js                  # Sign-up route (/registo)
    │   ├── historico.js                # History route (/historico)
    │   ├── registarSerie.js            # Set logging route (/registarSerie)
    │   └── listaExercicios/
    │       └── [categoria].js          # Dynamic workout split route (/listaExercicios/[categoria])
    │
    ├── features/                       # Feature-colocated screens & custom hooks
    │   ├── ecraInicial/                # Home dashboard (EcraInicialScreen, useEcraInicial)
    │   ├── listaExercicios/            # Exercise list & search (ListaExerciciosScreen, useListaExercicios)
    │   ├── registarSerie/              # Set logger, PR & progression chart (RegistarSerieScreen, useRegistarSerie)
    │   ├── historico/                  # Training history & filters (HistoricoScreen, useHistorico)
    │   ├── login/                      # Authentication UI & logic (LoginScreen, useLogin)
    │   └── registo/                    # Account registration UI & logic (RegistoScreen, useRegisto)
    │
    ├── components/                     # Shared React Native UI components
    │   ├── BannerSyncNuvem.jsx         # Floating cloud sync progress banner
    │   ├── Botao.jsx                   # Reusable themed button
    │   ├── Cabecalho.jsx               # Screen header with navigation & actions
    │   ├── ErrorBoundary.jsx           # Global render error boundary
    │   ├── Input.jsx                   # Themed text input
    │   ├── ModalConfirmacao.jsx        # Confirmation dialog (e.g., delete set)
    │   └── ModalEditarSerie.jsx        # Set editing modal
    │
    ├── context/                        # Global React Context providers
    │   ├── AuthContext.jsx             # Authenticated user session state
    │   ├── SeriesContext.jsx           # Global workout sets & sync state
    │   └── TemaContext.jsx             # Persistent light/dark theme state
    │
    ├── services/                       # External APIs & persistence layer
    │   ├── firebaseConfig.js           # Firebase App, Auth & Firestore initialization
    │   ├── authService.js              # Email/password & native Google Sign-In
    │   ├── treinoService.js            # Offline-first storage, queues & Firestore sync engine
    │   └── repdbService.js             # RepDB exercise illustration fetcher & cache
    │
    ├── constants/                      # Static configuration & design tokens
    │   ├── tema.js                     # Light & soft-dark color palettes and shadows
    │   └── treinos.js                  # PPL + Upper Body split, exercise order & RepDB mappings
    │
    └── utils/
        └── formatarData.js             # Date, time & session key formatting helpers
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables (`.env`)

Create a `.env` file in the project root with your Firebase and Google OAuth credentials:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
```

### 3. Start the React Native / Expo dev server

```bash
npx expo start
```

### 4. Publish an OTA update (EAS Preview)

On Windows PowerShell:

```powershell
$env:EXPO_NO_TELEMETRY=1; npx eas-cli update --branch preview --environment preview --message "Update description"
```
