# ProofPath

**Follow the money. Verify the progress. Build trust.**

ProofPath is an AI-assisted project accountability, financial transparency, and evidence-monitoring prototype built for community and social-impact initiatives.

> **Prototype Notice:** ProofPath is a hackathon MVP. It uses browser-local `localStorage` persistence for demo state, simulated contributions, and read-only Phantom wallet address connection. It does **not** include a shared database, user authentication, blockchain escrow, or on-chain fund transfers.

---

## Problem Statement

Supporters of community projects often lack visibility into how funds are allocated, what milestones have been completed, and whether submitted receipts align with planned budgets.

## Solution

ProofPath brings together:
- **Itemized budgets & planned vs. reported spending** per category
- **Milestone tracking** (`Planned`, `In Progress`, `Needs Review`, `Delayed`, `Completed`)
- **Rule-based risk indicators** (`LOW`, `MODERATE`, `HIGH`, `INSUFFICIENT DATA`)
- **AI-assisted receipt & invoice analysis** via server-side Google Gemini API (`POST /api/ai/analyze-evidence`)
- **Project-level AI transparency summaries** (`POST /api/ai/project-report`)
- **Demo Mode fallback scenarios** (`DEMO DATA — SIMULATED ANALYSIS`) so the workflow can be demonstrated even without an API key

---

## Key Features

1. **Public Project Transparency Pages (`/projects/[id]`)**
   - 30-second financial snapshot (target budget, reported raised, reported spent, remaining budget, % spent)
   - Category allocation vs. reported spending progress bars
   - Rule-based Risk Indicator with contributing factors and recommended actions
   - Milestone timeline with interactive demo status updates
   - AI Project Transparency Summary and Audit Trail

2. **AI Evidence Analyzer (`/analyzer` & embedded in Project Detail)**
   - Upload JPEG, PNG, or WebP receipt/invoice images (up to 3 MB) with instant preview
   - Sends image + budget context to `POST /api/ai/analyze-evidence` (never stored permanently)
   - Extracts vendor, document number, date, currency, total, tax, readability, and flags budget discrepancies using cautious, non-accusatory language
   - Includes **Try Demo Analysis** (Scenario A: Consistent Expense; Scenario B: Potential Discrepancy)

3. **Project Discovery (`/projects`) & Creation (`/create`)**
   - Live search, category filters, status filters, and sorting
   - Create new demo projects persisted in `localStorage`

4. **Monitoring Dashboard (`/dashboard`)**
   - Platform-wide derived metrics (consistent with the Landing Page)
   - Supported & followed projects, Audit Trail, Phantom wallet panel, and **Reset Demo** safeguard

---

## Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **AI SDK:** `@google/genai` (Google Gemini API, server-side only)
- **Deployment Target:** Vercel (Serverless Next.js routes, no external backend)

---

## Architecture

```text
Browser UI (React + localStorage demo state)
  ├── /api/ai/analyze-evidence (POST) ──▶ Google Gemini API ──▶ Validated JSON
  └── /api/ai/project-report   (POST) ──▶ Google Gemini API ──▶ Validated JSON
```

- **Server-side AI routes** validate file types, enforce a 3 MB image limit, handle timeouts/rate limits, and defend against prompt injection by treating document content as untrusted data.
- **Zero permanent image storage:** Uploaded receipt images are sent in-memory for the single analysis request and discarded.

---

## Local Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your server-side variables:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   > **How to get a Gemini API key:** Visit [Google AI Studio](https://aistudio.google.com/), sign in, and click **Create API key**. Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   *(On Windows PowerShell if script execution is restricted, use `npm.cmd run dev`.)*

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Deploying on Vercel

1. Push this repository to GitHub (`.env*` is gitignored; `.env.example` is included).
2. Import the project in [Vercel](https://vercel.com/new).
3. Add `GEMINI_API_KEY` and `GEMINI_MODEL` (`gemini-2.5-flash`) in **Project Settings → Environment Variables**.
4. Deploy. No separate backend server or database is required.

---

## Honest Limitations

- **Demo Data & Local Persistence:** Projects, contributions, and audit trail events are stored in your browser's `localStorage`. One visitor's changes are not shared with other users.
- **AI Limitations:** AI analysis extracts fields and compares them against user-supplied budgets. It **does not** verify receipt authenticity, confirm vendor existence, detect fraud with certainty, or verify physical project completion.
- **Wallet & Blockchain Limitations:** Phantom integration only connects to retrieve a read-only public address (or uses a clearly labeled simulated session). ProofPath does **not** have a deployed Solana program, smart-contract escrow, or real on-chain funding.
- **No Authentication:** There is no user login or role-based access control in this MVP.

---

## Future Roadmap

- Shared database (PostgreSQL / Supabase) and object storage for verified evidence archives
- Role-based authentication for project organizers and independent field reviewers
- Optional on-chain milestone attestation or Solana escrow integration after security audits
