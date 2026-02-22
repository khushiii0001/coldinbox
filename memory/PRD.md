# ColdInbox AI — PRD

## Product Overview
**ColdInbox AI** — An AI Cold Email Agent that audits websites and sends personalized outreach automatically.

**URL:** https://inbox-intelligence-4.preview.emergentagent.com

---

## Architecture
- **Frontend:** React 19 + Tailwind CSS + Framer Motion + Recharts + shadcn/ui
- **Backend:** FastAPI + MongoDB (motor async driver)
- **AI:** OpenAI GPT-4o via Emergent Universal Key (emergentintegrations library)
- **Webhook:** n8n webhook proxy via `/api/webhook/proxy` (httpx backend proxy for CORS)

---

## User Personas
- Freelancers & solo founders who want to automate cold outreach
- Growing agencies managing multiple client campaigns
- Enterprise sales teams requiring white-label and team collaboration

---

## Core Requirements (Static)
1. Apple-style minimal SaaS landing page
2. Full dashboard with outreach creation form
3. n8n webhook integration for form submission
4. AI-generated website audits and personalized emails
5. Activity feed, campaigns list, analytics charts
6. Fully responsive, premium UI with micro-animations

---

## What's Been Implemented

### 2025-02 — Initial Build
- **Landing Page** (`LandingPage.jsx`):
  - Hero section with floating 3D dashboard mockup
  - "How It Works" 3-step section
  - Features bento grid (12 feature cards)
  - Advanced Features dark section ("Built for Agencies & Growth Teams")
  - Pricing section (Starter $29, Growth $99, Agency $299)
  - Footer
  - Fixed glassmorphism navbar
- **Dashboard** (`DashboardLayout.jsx`, `DashboardHome.jsx`):
  - Sidebar navigation (Dashboard, Campaigns, Analytics, Settings)
  - 5 overview stat cards (Emails Sent, Replies, Open Rate, Active Campaigns, Leads)
  - Create New Outreach form (service, website URL, client name, email, tone, send mode, follow-up days)
  - Activity Feed
- **Campaigns Page** (`CampaignsPage.jsx`): Campaign cards with stats, delete, search
- **Analytics Page** (`AnalyticsPage.jsx`): Recharts line chart, pie chart, campaign table
- **Settings Page** (`SettingsPage.jsx`): Profile, Email, AI Preferences, Notifications tabs
- **Backend** (`server.py`): CRUD endpoints, AI generation, demo data seeding, analytics

### 2025-02 — Bug Fixes (All Errors Resolved)
- **Root cause**: Emergent visual-edits babel plugin crashed on recharts imports → replaced recharts with custom SVG line chart + CSS conic-gradient donut chart
- **Fixed**: `<obj.prop />` JSX patterns across LandingPage, DashboardLayout, SettingsPage (extracted to capitalized variables)
- **Fixed**: Removed unused imports (`useScroll`, `useTransform`, `Palette`, `Legend`, `useNavigate`)
- All 5 pages now compile and render without any errors
- Custom charts look better and are fully interactive (hover tooltips on line chart)
- **Form submission** sends `POST` to n8n via backend proxy (CORS-safe)
- **Webhook payload:** `{ service, website, clientName, clientEmail }`
- **Loading state:** Button shows spinner + "Processing…" text
- **Success state:** Animated checkmark + "Audit is being generated. Email will be sent shortly."
- **Error state:** "Something went wrong. Please try again."
- **Proxy endpoint:** `POST /api/webhook/proxy` → forwards to n8n

---

## Prioritized Backlog

### P0 — Core (Done)
- [x] Landing page with all sections
- [x] Dashboard with stats and form
- [x] n8n webhook integration
- [x] Campaign management
- [x] Analytics charts
- [x] Settings page

### P1 — Next Phase
- [ ] Activate n8n workflow in production mode (user action required)
- [ ] Add email sequence preview after submission
- [ ] Real-time webhook status polling
- [ ] User authentication (JWT or Google OAuth)
- [ ] CRM integration UI (HubSpot, Salesforce)
- [ ] Email template library

### P2 — Future
- [ ] White-label branding customization
- [ ] Multi-workspace support
- [ ] A/B test campaign builder
- [ ] Team member invitations
- [ ] Stripe billing integration

---

## Next Tasks
1. Activate n8n workflow in production mode at `cold-inbox.app.n8n.cloud`
2. Implement auth if needed (JWT or Google OAuth)
3. Add email preview section after successful submission
4. Build lead import (CSV upload) for bulk campaigns
