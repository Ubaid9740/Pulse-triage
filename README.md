# Pulse

**Disaster warning, triage, and coordinated emergency dispatch — built to keep working with zero internet.**

*CODE//CONNECT'26 — Problem 01.*  
Project brief: [`Pulse-Brief.pdf`](./Pulse-Brief.pdf)

<p>
  <a href="https://github.com/Ubaid9740/Pulse-triage/releases/latest/download/pulse.apk"><b>⬇ Download the Android app (APK)</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Ubaid9740/Pulse-triage/releases">All releases</a>
  &nbsp;·&nbsp;
  <a href="#run-a-command-post-with-the-apk">Run a command post with the APK</a>
</p>

## Screenshots

**Command dashboard** (laptop)

<table>
  <tr>
    <td><img src="docs/screenshots/dashboard.jpg" alt="Map of Karachi with ranked rescue cases, shelters, teams and a Silent Zone" /><br/><sub><b>Live map and rescue queue</b>: cases ranked by priority points, zones, shelters and teams</sub></td>
    <td><img src="docs/screenshots/case-detail.jpg" alt="A case explaining its priority score line by line" /><br/><sub><b>Why this score</b>: every point explained, two reports merged into one case</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dispatch.jpg" alt="Suggested boats for a case, ranked by travel time" /><br/><sub><b>Dispatch</b>: nearest suitable teams, with a warning when a team is needed elsewhere</sub></td>
    <td><img src="docs/screenshots/alert-composer.jpg" alt="Alert composer with zones, shelters and a phone preview" /><br/><sub><b>New alert</b>: hard-hit and silent zones pre-picked, live phone preview</sub></td>
  </tr>
</table>

**Field app** (phone)

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/app-setup.jpg" width="200" alt="Set up: helper, volunteer or rescue team" /><br/><sub><b>Set up</b>: pick a role</sub></td>
    <td align="center"><img src="docs/screenshots/app-home.jpg" width="200" alt="Home with an active flood warning" /><br/><sub><b>Home</b>: active warning, report, sync</sub></td>
    <td align="center"><img src="docs/screenshots/app-alert.jpg" width="200" alt="Signed flood warning with steps and shelters" /><br/><sub><b>Alert</b>: signed by the command post</sub></td>
    <td align="center"><img src="docs/screenshots/app-report.jpg" width="200" alt="Report form with who needs help" /><br/><sub><b>Report</b>: saved first, sent when possible</sub></td>
  </tr>
</table>

## Run a command post with the APK

The laptop is the command post: it runs the server and the dashboard. Phones on the same Wi-Fi
(or a phone hotspot, no internet needed) join it by scanning a QR code.

1. **Laptop:** start the server (step 1 of the Quick Start below), build the dashboard once
   (`cd dashboard; npm install; npm run build`), then open **http://localhost:8000**.
2. **Phones:** install the APK from the [Download link](https://github.com/Ubaid9740/Pulse-triage/releases/latest/download/pulse.apk). If Android asks, allow your
   browser to install unknown apps.
3. In the dashboard, click **Phone setup**. On each phone open Pulse, choose **Volunteer** or
   **Rescue team** and **Scan the setup QR**. Residents can tap **Start as Helper** instead.
4. Try it: **Replay** plays a made-up flood in Karachi; **New alert** sends a signed warning to
   every phone; reports from phones appear in the rescue queue within seconds.

If the laptop's Wi-Fi address changes, phones scan the setup QR again. Windows may ask to let
Python through the firewall the first time: allow it on private networks.

The APK is a test build signed by Expo (EAS), not from the Play Store. There is no iOS build; on
iPhone use Expo Go (step 3 of the Quick Start).

### The AI message reader (optional, free)

Texts, forwarded WhatsApps and call notes are read by keyword rules out of the box. With a free
Google Gemini key the server also reads them with AI (for example *"hum 6 log chhat pe hain, nani
ki saans phool rahi hai"* becomes 6 people, elderly, oxygen). Get a key at
aistudio.google.com/apikey, then in `server/.env` (copy `server/.env.example`, never commit it):

```
GEMINI_API_KEY=your-key
PT_AI=on
```

The free tier allows 15 requests a minute; the server paces itself to 14 and the keyword rules
carry on whenever the AI is busy or offline.

---

## Architecture Overview

```
                                      ┌────────────────────────────────────────┐
                                      │       Pulse Command Dashboard          │
                                      │         (React + Vite + Leaflet)       │
                                      │         Runs on Port 5173              │
                                      └──────────────────┬─────────────────────┘
                                                         │ REST / SSE
                                                         ▼
┌──────────────────────────┐  Sync / Packets  ┌────────────────────────────────────────┐
│     Pulse Mobile App     │ ◄──────────────► │           Pulse Server                 │
│ (React Native with Expo) │   (Ed25519 Signed│        (FastAPI + SQLite WAL)          │
│  Runs in Expo Go (8081)  │    X25519 Sealed)│         Runs on Port 8000              │
└────────────┬─────────────┘                  └──────────────────┬─────────────────────┘
             │                                                   │
             │ Phone-to-Phone Mesh                               │ Backup & Replay
             ▼                                                   ▼
┌──────────────────────────┐                  ┌────────────────────────────────────────┐
│     Nearby Field Phone   │                  │     Scenarios & Chaos Simulator        │
│ (Relays packets via QR)  │                  │       (Replay packs, Benchmarks)       │
└──────────────────────────┘                  └────────────────────────────────────────┘
```

| Component | Technology | Path | Description |
| :--- | :--- | :--- | :--- |
| **Server** | Python 3.11+, FastAPI, SQLite WAL | [`server/`](./server/) | Incident scoring engine, device key authentication, packet ingestion, team tracking, and Silent Zone detection. |
| **Dashboard** | React 18, Vite, Leaflet | [`dashboard/`](./dashboard/) | Command post map, real-time case triage, dispatch suggestions, alert broadcasting, and resource tracking. |
| **Field App** | React Native, Expo SDK 58 | [`field/`](./field/) | Citizen & rescuer mobile app with redesigned unified UI. Works 100% offline; relays packets phone-to-phone via QR mesh. |
| **Shared** | JSON Schemas, Multi-hazard profiles | [`shared/`](./shared/) | Contract specifications for flood, heat, earthquake, packets, and triage weights. |
| **Scenario** | Python simulation tools | [`scenario/`](./scenario/) | Automated scenario replay, synthetic load generator, and chaos testing suite. |

---

## Implemented Features & Capabilities

### 1. Security & Role-Based Onboarding
- **Helper Quick-Start:** Civilians and neighbors can immediately tap "Start as Helper" without scanning a QR code, utilizing fallback command-post public keys so reports can be submitted instantly during a disaster.
- **Volunteer & Rescue Team Authentication:** Volunteers and official rescue teams scan the Command Post setup QR code to securely bind signing keys (`sign_pk`) and box keys (`box_pk`), unlocking job assignments, welfare checks, and status streams.
- **Automated Device Trust & Scoring:**
  - When verified volunteer or rescue devices register, the server automatically flags them as `trusted = 1` in the database.
  - Incident reports originating from trusted devices automatically start with an elevated confidence score (**0.9** vs unverified **0.5**).

### 2. Mobile Field App (React Native / Expo)
- **High-Contrast Design System:** Unified design tokens (`T`, `RADIUS`, `TONES`), outdoor-legible surfaces, and danger/warning bands matching the command dashboard.
- **Native SVG Iconography:** Built-in vector stroke icon set without heavy third-party icon libraries.
- **Emergency Reporting:** Simplified report form with hazard selector, affected people stepper, special needs toggles, automatic GPS coordinate tagging with accuracy estimates, and landmark notes.
- **Cleaned Triage Feed:** Clean card design showing disaster type, location, and people count without distracting countdown timers.
- **Offline QR Mesh Network:**
  - Store-and-forward architecture with SQLite / AsyncStorage.
  - Generates rotating animated QR codes of encrypted packets for device-to-device transfers without internet, cellular, or Wi-Fi.
- **Safety & Crash Protection:** Top-level React `ErrorBoundary`, safe `SecureStore` fallbacks, and unsaved form leave guards.

### 3. Command Post Server (FastAPI + SQLite)
- **Deterministic Triage & Rescoring:**
  - Multi-hazard weighted scoring (flood, heat, earthquake) combining vulnerability, medical needs, and time elapsed.
  - Deduplication and report clustering: incoming reports from the same geohash location automatically merge into a single incident case with verifiable history.
- **Silent Zone & Vulnerable Outreach:**
  - Detects "Silent Zones" — severely impacted hazard regions from which zero reports have been received.
  - Cross-references opt-in vulnerable registries (elderly, mobility-impaired, oxygen-dependent) to automatically generate welfare-check tasks for field teams.
- **Cryptographic Packet Pipeline:**
  - End-to-end Ed25519 digital signatures and X25519 sealed box encryption.
  - Replay attack prevention and tampered packet rejection.
- **Live Dispatcher Operations:**
  - Interactive verification (`/verify`), case splitting (`/split`), manual priority overrides, and automated team recommendation based on distance and capabilities.

### 4. Interactive Dispatch Dashboard (React + Leaflet)
- **Live Incident Map:** Real-time visualization of active cases, severity markers, Silent Zones in red, and live rescuer team positions.
- **Emergency Alert Broadcasts:** Alert composer with multi-language support, automated evacuation point tagging, and text-to-speech loudspeaker announcements.
- **Resource & Stock Burn Tracking:** Monitors shelter capacity, medical supplies, fuel levels, and team availability statuses (Available, En Route, On Scene, Out of Service).

---

## System Requirements

- **Runtime:** Python 3.11+, Node.js 18+ (or 20+), Git, and PowerShell.
- **Mobile Device:** Android phone with the [APK](https://github.com/Ubaid9740/Pulse-triage/releases/latest/download/pulse.apk), or an Android phone / iPhone running **Expo Go** (SDK 58), on the same Wi-Fi / subnet.
- **Computer:** Windows, macOS, or Linux (laptop functions as the Command Post).

---

## Quick Start Guide

### 1. Backend Server (FastAPI)

```powershell
# Navigate to repo root and activate Python virtual environment
cd Pulse-triage
python -m venv server\.venv
.\server\.venv\Scripts\Activate.ps1

# Install requirements and start server
pip install -r server\requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --app-dir server --reload
```
- **API Health:** `http://localhost:8000/api/status`
- **Interactive Swagger Docs:** `http://localhost:8000/docs`
- **Setup QR Code:** `http://localhost:8000/api/setup-qr.png`

---

### 2. Command Dashboard (React + Vite)

Open a second terminal:
```powershell
cd Pulse-triage\dashboard
npm install
npm run dev
```
- Access Dashboard: **`http://localhost:5173`**

---

### 3. Mobile Field App (React Native / Expo)

Open a third terminal:
```powershell
cd Pulse-triage\field
npm install
npx expo start -c
```
1. Open the **Expo Go** app on your phone.
2. Scan the terminal's QR code to launch **Pulse**.

---

## Running Verification Tests

- **Backend Pytest Suite (247 tests):**
  ```powershell
  cd server
  python -m pytest
  ```

- **Field App Core Crypto & Mesh Protocol Tests:**
  ```powershell
  cd field
  $env:PT_TEST_SERVER="http://127.0.0.1:8000"; npm test
  ```
