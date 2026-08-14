# AI Finance Assistant

An AI-powered personal finance platform that helps users understand spending, manage budgets, and receive personalized financial insights.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS, React Router, Recharts, Supabase JS |
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| Database / Auth | Supabase (PostgreSQL + Auth) |
| AI | Google Gemini API |

## Project Structure

```
/
├── frontend/          # React + Vite application
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── services/
│       └── lib/
├── backend/           # FastAPI application
│   ├── routes/
│   ├── services/
│   ├── models/
│   └── utils/
├── README.md
└── .gitignore
```

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- A **Supabase** project (database already created)
- A **Google Gemini API key** (needed for CSV AI categorization)

## Setup

### 1. Clone and enter the project

```bash
cd AI_Finance
```

### 2. Backend setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env   # macOS / Linux
```

Edit `backend/.env` and add your credentials when ready:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_or_anon_key
SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

> **Note:** Supabase and Gemini keys are not required for Phase 1. The `/health` endpoint will report whether they are configured.

### 3. Frontend setup

```bash
cd frontend
npm install
copy .env.example .env   # Windows
# cp .env.example .env   # macOS / Linux
```

Edit `frontend/.env` when ready:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:8000
```

## Running Locally (Phase 1)

Open **two terminals**:

**Terminal 1 — Backend**

```bash
cd backend
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Login | http://localhost:5173/login |
| Signup | http://localhost:5173/signup |
| App (protected) | http://localhost:5173/app |
| Transactions | http://localhost:5173/app/transactions |
| AI Assistant | http://localhost:5173/app/assistant |
| Backend API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |
| Health check | http://localhost:8000/health |
| Auth test endpoint | http://localhost:8000/auth/me |

## Phase 2 — What to Test

1. **Sign up** — Create a new account at `/signup`.
2. **Sign in** — Log in at `/login` with email and password.
3. **Session persistence** — Refresh `/app`; you should stay signed in.
4. **Sign out** — Use the Sign out button; you should land on `/login`.
5. **Route protection** — While logged out, visit `/app` → redirected to `/login`.
6. **Guest redirect** — While logged in, visit `/login` or `/signup` → redirected to `/app`.
7. **Backend JWT** — Call `GET /auth/me` with `Authorization: Bearer <access_token>` from the browser devtools (Supabase session). Should return your user id and email.
8. **No secrets in frontend** — Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are used client-side.

> **Required for Phase 2+:** Both `frontend/.env` and `backend/.env` must include Supabase credentials. Set `SUPABASE_ANON_KEY` in backend `.env` (same as frontend anon key) so transaction queries respect Row Level Security.

## Phase 3 — What to Test

1. **Create** — Add a transaction at `/app/transactions`; confirm it appears in the list.
2. **Database** — Verify the row exists in Supabase `transactions` with your `user_id`.
3. **Edit** — Update amount, category, or date; confirm changes persist after refresh.
4. **Delete** — Delete a transaction (confirm dialog); confirm it is removed.
5. **Search** — Search by description text.
6. **Filters** — Filter by category, type (income/expense), and date range.
7. **Session** — Refresh the page; transactions should reload for the logged-in user.
8. **Auth guard** — Logged-out users cannot access `/app/transactions`.
9. **Isolation** — User A cannot see or modify User B's transactions (RLS + JWT scoping).

## Phase 4 — What to Test

1. **Dashboard loads** — Visit `/app` while logged in; metrics and charts appear.
2. **Totals** — Verify income, expenses, balance, and this-month expenses match your data.
3. **Category chart** — Expense totals by category match transaction sums.
4. **Monthly chart** — Last 6 months shown, including months with ₹0 activity.
5. **Spending trend** — Line chart reflects monthly expense totals.
6. **Recent transactions** — 5 most recent items with View all link to `/app/transactions`.
7. **Empty state** — New account with no transactions shows helpful empty state (no broken charts).
8. **Transactions unchanged** — `/app/transactions` CRUD still works.
9. **Isolation** — User A cannot see User B's analytics.

## Phase 5 — What to Test

1. **Valid CSV** — Upload sample CSV; preview appears with valid/invalid counts.
2. **Invalid rows** — Rows with bad dates, amounts, or types show as Invalid and are excluded.
3. **AI categorization** — Valid rows get categories from Gemini via backend.
4. **Preview confirm** — Import only happens after clicking "Import transactions".
5. **Database** — Imported rows appear in transaction list and dashboard totals update.
6. **Gemini fallback** — Without `GEMINI_API_KEY`, categories default to "Other" with a message.
7. **API key security** — No Gemini key in frontend source or direct browser requests to Google.
8. **Existing features** — Manual CRUD, dashboard, and auth still work.

> **CSV format:** `date,description,amount,type` — see spec for example. Supports BOM, quoted fields, and flexible date formats.

> **Gemini:** Add `GEMINI_API_KEY=your_key` to `backend/.env` only.

## Phase 6 — What to Test

1. **Assistant page** — Visit `/app/assistant` while logged in.
2. **Suggested questions** — Click a suggestion; verify a response appears.
3. **Spending question** — "Where am I spending the most?" returns your top category.
4. **Comparison** — "Compare this month with last month" uses backend-calculated totals.
5. **Insufficient data** — Ask about a category with no transactions; no hallucinated amounts.
6. **Bank balance** — Assistant explains it only knows recorded app transactions.
7. **Isolation** — User A cannot see User B's data (JWT + RLS).
8. **Existing features** — Dashboard, transactions, CSV import, and auth still work.

## Development Phases

| Phase | Status | Description |
|-------|--------|-------------|
| 1 | ✅ Done | Project setup, health endpoint, basic frontend |
| 2 | ✅ Done | Authentication & protected routes |
| 3 | ✅ Done | Transaction CRUD |
| 4 | ✅ Done | Dashboard & analytics |
| 5 | ✅ Done | CSV import & AI categorization |
| 6 | ✅ Current | AI financial assistant |
| 7 | Pending | Budget management |
| 8 | Pending | AI financial insights |
| 9 | Pending | Testing, polish, deployment prep |

## Security Notes

- Never commit `.env` files.
- The Gemini API key must **only** live in the backend — never expose it to the frontend.
- User identity on the backend is derived from the Supabase JWT — never trust a `user_id` sent from the client.
- All AI API calls go through FastAPI.

## License

Private project — for personal/educational use.
