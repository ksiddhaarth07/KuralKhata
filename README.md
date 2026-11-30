
# KuralKhata

**Voice-First Digital Credit (*Kadan / Udhaar*) Ledger & Instant Receipt Generator for Neighborhood Kirana / Maligai Stores**

**Live Demo (AWS CloudFront HTTPS):** https://d1vz98tnlhvlbi.cloudfront.net

---

## Problem Statement

Across India—and especially in neighborhood *maligai* and *kirana* stores across Tamil Nadu—millions of small shopkeepers still manage daily credit (*kadan* / *udhaar*) in **handwritten paper notebooks**. During peak morning and evening rush hours, this creates four major problems:

1. **Hands-Busy Counter Friction:** Shopkeepers are weighing rice, pouring oil, and packing bags—they cannot stop to type customer names, item weights, and rupee totals into complex form-based accounting apps.
2. **Language & Accent Barrier:** Most billing tools are English-only and fail when shopkeepers speak natural **Tamil**, **Tanglish** (code-mixed Tamil + English, e.g., *"Murugan 2 kilo arisi 250 ruba kadan"*), or **Indian English**.
3. **Revenue Leakage & Forgotten Entries:** Missed notebook entries, mental math errors on split cash + credit payments, unlogged daily cash drawer expenses (*selavu*), and awkwardness around reminding customers for overdue *udhaar* silently drain working capital.
4. **Connectivity & Cost Barriers:** Small counters inside concrete buildings often face patchy mobile data and cannot afford paid SaaS subscriptions or cloud API setups.

### How KuralKhata Solves It

**KuralKhata** turns a single spoken sentence in **Tamil (`ta-IN`)** or **Indian English (`en-IN`)** into a verified ledger entry, updated customer balance, scannable UPI QR bill, and WhatsApp receipt—running **100% in the browser** with **zero API keys**, **zero login walls**, and **zero backend cost**.

---

## Screenshots & Design Reference

### Customer Khata & Trust Status
![KuralKhata Customer Khata Directory](docs/screenshots/customer-khata.png)

### Stamped PNG Bills & Offline UPI QR
![KuralKhata Bills and UPI QR](docs/screenshots/bills-upi-qr.png)

### Daily Hisab & Gala Reconciliation
![KuralKhata Daily Hisab](docs/screenshots/daily-hisab.png)

### UI Design Reference
![KuralKhata Design Reference](docs/screenshots/design-reference.jpg)

KuralKhata lets shopkeepers record credit sales, cash settlements, split bills, and daily shop expenses (*selavu*) hands-free using **Tamil (`ta-IN`)**, **Tanglish**, or **Indian English (`en-IN`)**—with **zero API keys**, **zero build steps**, and **100% offline-capable browser execution**.

---

## Implemented Features in KuralKhata

### 1. Live Voice Terminal (`ta-IN` & `en-IN`)
- **Bilingual Voice Input:** Supports Tamil (`ta-IN`) and Indian English (`en-IN`) via browser-native Web Speech API (`SpeechRecognition`) with live interim transcription.
- **Hands-Free Counter Controls:** Tap to speak, hold **Spacebar**, or toggle **Continuous Counter Mode (ON/OFF)** for back-to-back entries, paired with a live microphone volume level meter and active-listening waveform.
- **Multi-Hypothesis & Phonetic Correction:** Evaluates top speech alternatives (`maxAlternatives = 5`) and normalizes Tamil/Tanglish/English number words, grocery terms, and common ASR mishearings.
- **Self-Learning Voice Aliases:** Saves corrected customer name pronunciations in `localStorage` so future spoken entries auto-match accurately.
- **Spoken Audio Confirmation:** Reads back saved entries, balance answers, and undo confirmations aloud via `speechSynthesis`.

### 2. Optimistic Voice Execution & Smart NLP
- **Optimistic 3.5-Second Auto-Commit:** High-confidence voice entries save immediately with a 3.5-second visual countdown bar and inline **Edit / Hold** option; low-confidence entries pause in a structured Confirmation Preview (**Confirm**, **Edit**, **Cancel**).
- **Supported Voice Intents:**
  - **Credit Sale (`CREDIT`):** Extracts customer name, itemized groceries with Indian units (`kg`, `litre`, `packet`), and rupee total.
  - **Cash Settlement (`PAID`):** Deducts payments received from a customer's pending balance.
  - **Split Payment (`SPLIT`):** Logs partial cash collected and remaining credit in one spoken sentence.
  - **Shop Expense (`EXPENSE` / Selavu):** Logs daily cash drawer expenses and deducts them from Net Gala Cash.
  - **Balance Query (`QUERY_BALANCE`):** Answers spoken balance checks (e.g., `"What is Murugan's balance?"` / `"Murugan evlo kadan?"`) without creating a transaction.
  - **Voice & 1-Click Undo (`UNDO`):** Reverts the most recent transaction and restores the exact previous balance.

### 3. Four-Page Neobrutalist Workspace
- **Dashboard (`index.html`):** Displays KPI cards (**Today's Credit**, **Cash Collected**, **Total Market Udhaar**), **Today's Activity** bar chart, **Quick Actions** triggers, and **Today's Business Snapshot** (**Total Sales**, **Transactions**, **Expenses (Selavu)**, **Net Gala Cash**).
- **Customer Khata (`customers.html`):** Customer directory with voice/form onboarding (name, 10-digit mobile number, credit limit), credit limit alerts, 1-tap full balance settlement, and WhatsApp payment reminders / mini-statements.
- **Bills & UPI QR (`receipts.html`):** Filterable transaction log with `<canvas>` stamped digital bill PNG generation, scannable `upi://pay` QR codes, and direct `wa.me` WhatsApp receipt links.
- **Daily Hisab (`analytics.html`):** End-of-day gala cash reconciliation, editable **Item Price Book** (auto-calculates known item rates), learned voice alias manager, and 1-click **CSV / JSON** export.

### 4. Zero-Key Architecture & Deployment
- **100% Client-Side Persistence:** Runs entirely in the browser using `localStorage` with zero external API keys, databases, or login walls.
- **Docker & Static Cloud Hosting Ready:** Packaged with `Dockerfile`, `nginx.conf`, and `docker-compose.yml` (port `8080`) as well as direct static hosting on **AWS S3 + CloudFront**.

---

## Quick Start (Docker — Recommended)

Requires **zero `.env` files** and **zero secret keys**.

```bash
docker compose up -d --build
```

Open **`http://localhost:8080`** in **Google Chrome** or **Microsoft Edge** and allow microphone access.

To stop the container:
```bash
docker compose down
```

### Alternative: Run Without Docker
```bash
python -m http.server 8080
```
Then open **`http://localhost:8080`** in Chrome or Edge.

---

## Voice Command Examples

| Action | Example Spoken Command |
| --- | --- |
| **Credit Sale** | `"Murugan 2 kilo rice 1 litre oil 250 rupees credit"` |
| **Tamil / Tanglish Credit** | `"முருகன் கணக்குல 300 ரூபாய் கடன் எழுது"` |
| **Cash Settlement** | `"Senthil gave 500 rupees cash"` |
| **Split Bill** | `"Murugan 340 bill 200 cash paid balance credit"` |
| **Change Calculator** | `"340 bill 500 note given"` |
| **Shop Expense (Selavu)** | `"Expense 300 rupees milk delivery"` / `"Selavu 150 rupees tea"` |
| **Set Item Rate** | `"Set rice rate 60 rupees per kilo"` |
| **Add Customer** | `"Add customer Karthik 9876543210"` |
| **Balance Query** | `"What is Murugan's balance?"` / `"Murugan evlo kadan?"` |
| **Mini-Statement** | `"Send Murugan's statement"` |
| **End-of-Day Summary** | `"Today's summary"` / `"Innaiku hisab enna?"` |
| **Undo Last Entry** | `"Undo last entry"` / `"கடைசி என்ட்ரி ரத்து"` |

---

## Project Structure

```text
kural-khata/
├── index.html          # Dashboard & Voice Counter
├── customers.html      # Customer Khata & Onboarding Directory
├── receipts.html       # Stamped PNG Bills & Dynamic UPI QR
├── analytics.html      # Daily Hisab, Selavu Expenses, Price Book & Export
├── styles.css          # Neobrutalist 3-column responsive design system
├── layout.js           # Shared shell, persistent voice terminal & page controllers
├── voice.js            # Web Speech API (STT/TTS) & AudioContext mic meter
├── parser.js           # Bilingual Tamil/English NLP, phonetic correction & scoring
├── storage.js          # localStorage ledger, expenses, price book, aliases & CSV/JSON
├── qr.js               # Zero-dependency offline QR code <canvas> encoder
├── manifest.json       # PWA manifest
├── sw.js               # Offline Service Worker
├── icon.svg            # App icon
├── nginx.conf          # Nginx config with gzip, no-cache & security headers
├── Dockerfile          # Lightweight nginx:alpine container with healthcheck
├── docker-compose.yml  # One-command startup on port 8080
└── .dockerignore       # Build context exclusions
```

---

## Browser & Security Notes

- **Supported Browsers:** Google Chrome or Microsoft Edge (desktop or Android) for `window.SpeechRecognition` / `webkitSpeechRecognition`.
- **Secure Context:** Always access via `http://localhost:8080` locally or `https://` in production (e.g., AWS S3 + CloudFront) so browser microphone permissions remain enabled.
- **Zero Secrets:** All data is stored locally in the browser's `localStorage`; no external API keys or backend databases are used.
