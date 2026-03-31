# IDBI Merchant Banking Web Portal

Production-grade React web portal for IDBI Bank merchants.

## Quick Start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build → dist/
npm run preview    # preview production build
```

## Test Credentials (Staging)
| Field    | Value        |
|----------|-------------|
| Username | 7008533247  |
| Password | Idbi@2026   |

## Project Structure
```
src/
├── services/api.js          # All API calls + auth token management
├── store/AuthContext.jsx     # Global auth state (React Context)
├── components/
│   ├── UI.jsx               # Full design-system (Button, Input, Modal, Table…)
│   └── ProtectedRoute.jsx   # Auth guard
└── pages/
    ├── Login.jsx            # Login + ForgotPw + OTP + PasswordChange flows
    ├── Layout.jsx           # Sidebar + Header shell
    ├── Dashboard.jsx        # Stats, VPA selector, Quick Actions
    ├── Transactions.jsx     # Reports (Today/Monthly/Custom) + download
    ├── QRDetails.jsx        # Static & Dynamic QR generation
    ├── Language.jsx         # Soundbox language update
    └── Support.jsx          # Tickets, raise query, chat, close ticket
```

## Environment Variables
Copy `.env.example` → `.env` and fill in:
```
VITE_AUTH_BASE=https://auth-dev-stage.iserveu.online
VITE_API_BASE=https://api-dev-stage.iserveu.online
VITE_OIDC_ISSUER=https://idbi-auth-stage.isupay.in/application/o/merchant-application
VITE_CLIENT_ID=f8VJ2UAbdFFEKRW1pkO1rFiA
VITE_PASS_KEY=<your-pass-key>
```

## Features
- **Auth** — OIDC Resource Owner Password flow, auto token refresh, session persistence
- **Dashboard** — VPA selector, live stats (Today/Yesterday), Quick Actions
- **Transaction Reports** — Today / Monthly / Custom date range; stream or Excel download via polling
- **QR Details** — Static QR (fetched from API) + Dynamic QR with 2-min countdown timer
- **Language Update** — Fetch/update soundbox language per device TID
- **Help & Support** — Ticket list, raise query with attachment, threaded chat, close ticket

## Tech Stack
React 18 · React Router 6 · Axios · Vite 5 · DM Sans / DM Mono fonts
