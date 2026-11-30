# KuralKhata

**Voice-First Digital Credit (*Kadan / Udhaar*) Ledger & Instant Receipt Generator for Neighborhood Kirana / Maligai Stores**

**Live Demo (AWS CloudFront HTTPS):** https://d1vz98tnlhvlbi.cloudfront.net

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

## Key Features

- **Bilingual Voice Terminal (`voice.js` + `parser.js`):**
  - Multi-hypothesis Web Speech API capture (`maxAlternatives = 5`) with live `AudioContext` mic volume meter and waveform.
  - Phonetic ASR error correction for South Indian / Tanglish pronunciations (e.g., `"morgan 2 kg rc 250 ruba cotton"` → `Murugan`, `2 kg arisi`, `₹250`, `CREDIT`).
  - Self-learning acoustic alias memory (`kk_learned_aliases` in `localStorage`) when you correct a customer name.
- **Optimistic Voice Pipeline:**
  - High-confidence entries (`>= 75%`) commit optimistically with a **3.5-second Hold/Edit countdown**.
  - Low-confidence entries (`< 75%`) pause in a **Confirmation Preview** (`✓ Confirm`, `✎ Edit`, `✕ Cancel`), also supporting voice confirmation (`"Yes"` / `"Confirm"` / `"Aama"`).
- **Split Payment, Change & Price Book:**
  - Split Cash + Credit in one sentence (`"Murugan 340 bill 200 cash paid balance credit"`).
  - Instant change calculation (`"340 bill 500 note given"`).
  - Smart Item-Rate Memory ("Price Book") auto-learns unit rates and calculates totals when rupee amounts are omitted.
- **Stamped PNG Bills, Offline UPI QR & WhatsApp Integration (`qr.js`):**
  - Pure Vanilla JS `<canvas>` QR generator renders scannable `upi://pay` QR codes offline.
  - One-click **Download PNG**, **Web Share API**, and direct **WhatsApp Receipts / Mini-Statements** (`wa.me/91<phone>?text=...`).
- **4-Page Landscape Neobrutalist Dashboard:**
  - `index.html` — Live Voice Counter, Today's Activity bar chart, Quick Actions, Business Snapshot, and Recent Transactions.
  - `customers.html` — Customer Khata Directory, `PAID` / `PENDING` / `OVERDUE` status badges, credit limits, 1-tap Settle, and WhatsApp Reminders/Statements.
  - `receipts.html` — Filterable transaction receipts with `<canvas>` stamped PNG bill preview & UPI QR.
  - `analytics.html` — End-of-Day Gala Reconciliation (including Voice *Selavu* expenses), editable Price Book, Learned Aliases, and CSV/JSON backup export.
- **Offline PWA Support:** Includes `manifest.json` and `sw.js` Service Worker for installable counter-tablet/desktop use.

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
