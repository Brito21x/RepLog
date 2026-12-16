<div align="center">
  <img src="assets/logo.png" alt="RepLog Logo" width="96" height="96" />
  <h1>RepLog</h1>
  <p>
    <strong>Offline-First React Native Workout Tracker</strong><br />
    Built with <strong>React Native</strong> and <strong>Expo</strong> for structured <strong>Push / Pull / Legs / Upper Body</strong> strength training, featuring instant local persistence, Cloud Firestore sync, Personal Records (PRs), and per-machine progression analytics.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React_Native-0.88.1-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" />
    <img src="https://img.shields.io/badge/Expo-~58.1-000020?style=for-the-badge&logo=expo" alt="Expo" />
    <img src="https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/Architecture-Offline--First-16A34A?style=for-the-badge" alt="Offline-First" />
  </p>
</div>

---

## Overview

**RepLog** is a **React Native** mobile application engineered for fast, distraction-free set logging in the gym—even with zero network connectivity. Built on an **offline-first architecture** powered by `AsyncStorage` and **Cloud Firestore**, every logged, edited, or deleted set is persisted locally in real time and reconciled in the background with minimal read/write overhead.

---

## Key Features

- **Structured Training Split (PPL + Upper):** Dedicated **Push**, **Pull**, **Legs**, and **Upper Body** views with global exercise search and shared exercise tracking across training days (*Lateral Pulldown*, *Bicep Curl*, *Rear Delt Fly*, *Incline Dumbbell Press*, and *Tricep Pushdown*).
- **Offline-First Sync Engine:**
  - Full offline support for creating, repeating, editing, and deleting sets via persistent local queues.
  - Automatic background synchronization on app launch, foreground resume, and manual sync triggers.
  - Per-machine timestamp caching (`atualizadoEm`) to prevent redundant Firestore collection reads.
- **Fast Set Logging & Last-Session Recall:**
  - Ergonomic `+` / `-` steppers for reps and load (kg) with optional set notes.
  - One-tap **Last Workout** preview displaying the last 3 sets for quick weight/rep recall.
  - Non-intrusive floating confirmation toast and double-tap protection.
- **Personal Records (PRs) & Progression Charts:**
  - Automatic all-time PR detection per exercise.
  - Machine progression chart tracking peak daily weight across all recorded sessions.
- **Complete Training History:** Chronological daily log with category filters (`All`, `Push`, `Pull`, `Legs`, `Upper Body`), inline editing, and deletion.
- **Exercise Illustrations (RepDB):** Integrated exercise dataset with local image caching.
- **Persistent Light & Dark Themes:** Smooth theme switching persisted across app restarts.
- **Native Auth & OTA Updates:** Email/password authentication, native Google Sign-In, and in-app OTA update checks via **EAS Updates**.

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
├── assets/                     # App icon and branding assets
├── docs/screenshots/           # Application screenshots for documentation
└── src/
    ├── app/                    # Expo Router routes (_layout, index, login, registo, historico, registarSerie, listaExercicios/[categoria])
    ├── components/             # Reusable React Native UI components (buttons, headers, inputs, modals, sync banner, error boundary)
    ├── constants/              # Light/dark theme tokens (tema.js) and exercise catalog (treinos.js)
    ├── context/                # Global React Context providers (AuthContext, SeriesContext, TemaContext)
    ├── features/               # Feature-colocated screens and custom hooks (ecraInicial, listaExercicios, registarSerie, historico, login, registo)
    ├── services/               # Firebase config, auth service, offline-first sync engine (treinoService), and RepDB client
    └── utils/                  # Date and timestamp formatting helpers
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
