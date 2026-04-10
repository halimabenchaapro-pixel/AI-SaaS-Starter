# ScribeAI — AI-Powered Writing SaaS

A full-stack SaaS application with AI text tools, user authentication,
Stripe payments, and usage-based access control.

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Summarize
![Summarize](screenshots/summarize.png)

### Rewrite
![Rewrite](screenshots/rewrite.png)

### Expand
![Expand](screenshots/expand.png)

### Billing
![Billing](screenshots/billing.png)

### Settings
![Settings](screenshots/settings.png)

![Settings - Danger Zone](screenshots/settings-danger.png)

## Features
- Summarize, rewrite, and expand any text with Claude AI
- Real-time streaming AI responses
- Free tier (10 requests/day) + Pro tier (unlimited, $9/month)
- Stripe checkout and subscription management
- JWT authentication with protected routes
- Profile management and account deletion
- Tone customization for AI responses

## Tech Stack
Next.js 14 · FastAPI · PostgreSQL · Claude API · Stripe · Docker

## Local Setup

### Prerequisites
- Docker and Docker Compose
- Node.js 18+
- Python 3.11+
- Stripe account (for payments)
- Anthropic API key (for Claude AI)

### Quick Start

```bash
git clone https://github.com/halimabenchaapro-pixel/AI-SaaS-Starter.git
cd AI-SaaS-Starter/ai-saas

# Set up environment variables
cp backend/.env.example backend/.env    # fill in your keys
cp frontend/.env.local.example frontend/.env.local

# Start all services
docker-compose up
```

App runs at http://localhost:3000 · API at http://localhost:8000/docs

### Environment Variables

#### Backend (.env)
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | JWT signing secret |
| `ANTHROPIC_API_KEY` | Claude API key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_PRO_PRICE_ID` | Stripe Price ID for Pro plan |

#### Frontend (.env.local)
| Variable | Description |
|---|---|
| `NEXTAUTH_URL` | App URL (http://localhost:3000) |
| `NEXTAUTH_SECRET` | NextAuth encryption secret |
| `NEXT_PUBLIC_API_URL` | Backend API URL |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |

### Stripe Setup
1. Create account at [stripe.com](https://stripe.com)
2. Create a product: "ScribeAI Pro" — $9/month recurring
3. Copy the Price ID (`price_xxx`) to env vars
4. Install Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
5. Copy the webhook signing secret (`whsec_xxx`) to env vars
6. For testing use card: `4242 4242 4242 4242`, any future date, any CVC

### Running Migrations
```bash
cd backend
alembic upgrade head
```

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Next.js   │────▶│   FastAPI   │────▶│ PostgreSQL  │
│  Frontend   │     │   Backend   │     │  Database   │
└─────────────┘     └──────┬──────┘     └─────────────┘
       │                   │
       │                   ├──▶ Claude AI (Anthropic)
       │                   │
       └───────────────────┴──▶ Stripe (Payments)
```

## Deployment

### Frontend → Vercel
```bash
cd frontend
npx vercel --prod
# Set all env vars in Vercel dashboard
# Set NEXT_PUBLIC_API_URL to your Railway backend URL
```

### Backend + DB → Railway
```bash
# railway.app → New project → Deploy from GitHub
# Add PostgreSQL plugin
# Set all env vars
# Railway auto-detects Dockerfile
```

## API Endpoints

### Auth
- `POST /auth/register` — Create account
- `POST /auth/login` — Sign in
- `GET /auth/me` — Get current user
- `POST /auth/refresh` — Refresh token

### AI
- `POST /ai/generate` — Generate AI text (streaming SSE)

### Billing
- `POST /billing/create-checkout` — Create Stripe checkout
- `POST /billing/portal` — Open Stripe portal
- `GET /billing/subscription` — Get subscription info

### Users
- `GET /users/me` — Get user with subscription
- `PUT /users/me` — Update profile
- `GET /users/usage` — Get usage stats
- `DELETE /users/me` — Delete account
