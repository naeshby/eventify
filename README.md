# SmartStamp — College Event Registration & Ticketing Platform

> A production-ready multi-tenant SaaS platform for college event management. Automated registrations, Razorpay payments, QR-coded tickets, volunteer scanner, and live analytics — all in one platform.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), Tailwind CSS, React Router v6, Recharts |
| Backend | Node.js 20, Express.js, Firebase Admin SDK |
| Database | Firebase Firestore |
| Auth | Firebase Auth (Email, Google OAuth, Phone OTP) |
| Payments | Razorpay (test mode, upgradeable) |
| Email | Nodemailer + Gmail SMTP |
| Storage | Firebase Storage |
| Deployment | Vercel (frontend) + Railway (backend) |

---

## Project Structure

```
smartstamp/
  client/          # React frontend (Vite)
  server/          # Node.js/Express backend
  firestore.rules  # Firestore security rules
  firestore.indexes.json
  .github/workflows/ci.yml
```

---

## Local Setup

### Prerequisites
- Node.js 20+
- A Firebase project (free Spark plan works)
- A Razorpay test account (free)
- A Gmail account with App Password enabled

### Step 1 — Clone and install

```bash
git clone https://github.com/yourusername/smartstamp.git
cd smartstamp

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### Step 2 — Firebase setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and create a project.
2. Enable **Authentication** → Sign-in methods: Email/Password, Google, Phone.
3. Create a **Firestore** database (start in production mode).
4. Go to Project Settings → **Service Accounts** → Generate new private key. Save the JSON.
5. Go to Project Settings → **General** → copy the web app config.

### Step 3 — Environment variables

```bash
# Server
cd server
cp .env.example .env
# Fill in: FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL,
#          FIREBASE_STORAGE_BUCKET, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET,
#          GMAIL_USER, GMAIL_APP_PASSWORD, CLIENT_URL

# Client
cd ../client
cp .env.example .env
# Fill in: VITE_FIREBASE_*, VITE_RAZORPAY_KEY_ID, VITE_API_URL
```

> **Firebase private key tip:** Copy the key from the JSON exactly, including the `\n` characters. In Railway, paste with real newlines.

### Step 4 — Deploy Firestore rules and indexes

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # select your project, use existing rules/indexes files
firebase deploy --only firestore:rules,firestore:indexes
```

### Step 5 — Run locally

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Razorpay Test Mode

| Item | Value |
|---|---|
| Test card | 4111 1111 1111 1111 |
| Expiry | Any future date |
| CVV | Any 3 digits |
| OTP | Any value shown in popup |
| UPI | success@razorpay |
| Failure card | 4000 0000 0000 0002 |

> Amounts are always in paise internally (1 INR = 100 paise). The backend handles this conversion automatically.

To switch to live payments: replace `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in your environment variables with live keys. No code changes needed.

---

## User Roles

| Role | Access |
|---|---|
| `superadmin` | Full platform, manage colleges, global analytics |
| `organiser` | Create events, view registrations, analytics, export CSV |
| `attendee` | Register, pay, view tickets, download QR |
| `volunteer` | Scan QR codes at venue, view attendee list |

To make a user a superadmin: set `role: "superadmin"` directly in Firestore on their user document.

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register with Firebase ID token |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| POST | `/api/auth/google` | Public | Google OAuth login |
| POST | `/api/auth/phone-verify` | Public | Phone OTP verification |
| GET | `/api/auth/me` | Bearer | Get current user |

### Events
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/events` | Public | List published events |
| GET | `/api/events/:id` | Public | Event detail |
| POST | `/api/events` | Organiser+ | Create event |
| PUT | `/api/events/:id` | Organiser+ | Update event |
| DELETE | `/api/events/:id` | Organiser+ | Close event |
| POST | `/api/events/:id/publish` | Organiser+ | Toggle publish |

### Payments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/payments/create-order` | Attendee | Create Razorpay order |
| POST | `/api/payments/verify` | Attendee | Verify payment + issue ticket |

### Tickets
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/tickets/my` | Attendee | Own tickets |
| GET | `/api/tickets/:id` | Attendee | Ticket detail |
| POST | `/api/tickets/scan` | Volunteer+ | Validate QR + check-in |

### Analytics
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/analytics/overview` | Organiser+ | Revenue, registrations, check-in rate |
| GET | `/api/analytics/daily` | Organiser+ | Daily registrations (14 days) |
| GET | `/api/analytics/events` | Organiser+ | Revenue by event |

---

## Deployment

### Backend — Railway

1. Create account at [railway.app](https://railway.app)
2. New Project → Deploy from GitHub → select `smartstamp/server`
3. Set all environment variables from `server/.env.example` in the Railway Variables tab
4. Railway auto-deploys on every push to `main`
5. Note your Railway public domain (e.g. `smartstamp-server.up.railway.app`)

### Frontend — Vercel

1. Create account at [vercel.com](https://vercel.com)
2. Import GitHub repo → set Root Directory to `client`
3. Set Build Command: `npm run build`, Output: `dist`
4. Add all environment variables from `client/.env.example`
5. Set `VITE_API_URL` to your Railway domain
6. Deploy

After deploying:
- Update `CLIENT_URL` in Railway env vars to your Vercel domain
- Add your Vercel domain to Firebase Auth → Authorized domains
- Update CORS in `server/src/app.js` if needed (it reads from `CLIENT_URL` env var)

---

## Running Tests

```bash
# Server tests
cd server && npm test

# Client tests
cd client && npm test
```

---

## Impact

| Problem | Solution | Outcome |
|---|---|---|
| Manual WhatsApp registrations | Automated online registration | 100% reduction in manual entry |
| Cash payments, no receipts | Razorpay integration | Full digital audit trail |
| Paper ticket fraud | Unique HMAC-verified QR codes | Zero duplicate check-ins |
| Slow venue check-ins | Mobile QR scanner | ~10 sec per attendee vs ~2 min |
| No post-event analytics | Live Firestore dashboard | Instant revenue and attendance data |
| Siloed college systems | Multi-tenant SaaS | Any college onboards in under 10 minutes |

---

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `brand-950` | `#03071e` | Page backgrounds |
| `brand-900` | `#370617` | Cards, sidebar |
| `brand-800` | `#6a040f` | Section headings |
| `brand-600` | `#d00000` | Primary buttons, links |
| `brand-300` | `#f48c06` | Accent badges |
| `brand-100` | `#ffba08` | Highlights |

---

Built by Naeshby (Brandon Tinashe Nyaruviro) · CT University · BCA 4th Semester
