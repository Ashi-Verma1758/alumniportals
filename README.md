# 🏛️ Architectural Archivist: Alumni Networking Portal

![Showcase Hero](public/hero_showcase.png)

A professional, museum-catalog-inspired platform for alumni discovery and networking. Built with **Next.js 16**, **Supabase**, and **TanStack Query**, this portal leverages a sophisticated search engine and real-time communication system within a minimalist, geometric design language.

## 🚀 Key Highlights

- **Selective Discovery**: Advanced search directory filtering by skills, company, and graduation batch.
- **Museum-Catalog Aesthetic**: High-contrast, brutalist design system with a clean light-mode interface.
- **Real-Time Pulse**: 1:1 messaging with live updates, unread tracking, and instant notifications.
- **Coordinated Events**: Full event lifecycle management from creation to RSVP coordination.
- **Security-First Core**: Robust data protection via Postgres Row Level Security (RLS) policies.

---

## 🛠️ Technology Stack

### Core Frameworks
- **Next.js 16** (App Router): Modern server-rendered architecture.
- **React 19**: Latest React features for a responsive experience.
- **TypeScript**: Full type-safety across the stack.

### Backend & Infrastructure (Supabase)
- **Auth**: Secure email/password and social login.
- **Postgres DB**: Relational data management with advanced SQL functions.
- **Realtime**: Live updates for messaging and notifications.
- **Storage**: Media handling for user-uploaded avatars.

### Styling & UI
- **Tailwind CSS 4**: Utility-first styling with modern features.
- **Radix UI**: Accessible, headless UI primitives.
- **shadcn-style**: Sophisticated geometric components.
- **Lucide Icons**: Clean, light-weight iconography.

### Data Management
- **React Query (v5)**: Strategic server-state caching and synchronization.
- **Zod**: Type-safe validation for schemas, API payloads, and URL parameters.
- **React Hook Form**: Performant form management and validation.

---

## 🏰 Architectural Overview

The portal is designed around three distinct but integrated layers:

### 1. UI Infrastructure (`app/` & `components/`)
- Routes are organized by feature domain (e.g., `/dashboard`, `/search`, `/messages`).
- Components are structured by atomic design principles, with `components/ui/` housing the primitive tokens.
- **Providers**: `app-providers.tsx` establishes the runtime context for caching and UI notifications.

### 2. Application Logic (`lib/` & `hooks/`)
- **Authentication**: `auth.ts` centralizes session checks for both Server Components and Edge Middleware.
- **Data Hydration**: `server-data.ts` facilitates server-side fetching for instant first-paints.
- **Real-Time Synchronization**: `use-message-realtime.ts` manages live message streams, bridging the Gap between Supabase Realtime and React Query.

### 3. Database Core (`supabase/`)
- **Schema Management**: Relational tables (`profiles`, `conversations`, `messages`, etc.) with strict foreign keys.
- **Business Logic in SQL**: Specialized functions handle complex operations like full-text search and conversation deduplication.
- **Security (RLS)**: Policies ensure that users can only interact with data they own or have permission to see.

---

## 🏗️ Project Structure

```bash
├── app/                  # Routing handles and API routes
├── components/           # UI and feature-specific components
├── hooks/                # Custom React hooks (real-time listeners, etc.)
├── lib/                  # Shared utilities, auth logic, and data helpers
├── public/               # Static assets and fonts
├── scripts/              # Utility scripts (e.g., demo seeder)
├── supabase/             # Database migrations and configuration
├── types/                # Project-wide TypeScript definitions
└── package.json          # Dependency manifest
```

---

## 🏁 Getting Started

### 1. Prerequisites
- **Node.js**: `20.x` or higher
- **Supabase**: A dedicated project instance

### 2. Environment Configuration
Clone the `.env.local.example` and update with your Supabase credentials:

```bash
cp .env.local.example .env.local
```

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project endpoint |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your anon/public API key |

### 3. Database Initialization
Apply the sequential migrations located in `supabase/migrations/`:
1. `20260330170000_initial_alumni_portal.sql`: The base schema.
2. `20260331153000_fix_message_function_current_user_conflict.sql`: Critical bug fix for messaging.

*Tip: Paste these into the Supabase SQL Editor or run `supabase db push` if using the CLI.*

### 4. Installation & Local Execution
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the portal.

---

## 🚢 Main User Flows

### I. Identity Retrieval (Signup)
Users sign up through `/signup`. A database trigger in Postgres automatically clones their auth identity into a public `profiles` record, ready for customization in the `/dashboard`.

### II. Archive Navigation (Search)
The `/search` directory utilizes an optimized SQL `search_profiles` function. This provides lightning-fast filtering of the alumni network with indexed full-text search capability.

### III. Synchronized Correspondence (Messaging)
Messaging threads are deduplicated at the database level via `ensure_conversation`. The UI updates instantly via `hooks/use-message-realtime.ts`, ensuring a professional, chat-like experience.

### IV. Curated Gatherings (Events)
A comprehensive event board allows for RSVPs and creation of new networking opportunities, with real-time attendee tracking.

---

## 🐳 Deployment & Containerization

Build a portable production image:
```bash
docker build -t alumni-networking-portal .
```

Run the containerized application:
```bash
docker run --rm -p 3000:3000 alumni-networking-portal
```

---

## 🧪 Quality Standards

Maintain the integrity of the Archivist code with:
- **Type Checking**: `npm run typecheck`
- **Linting**: `npm run lint`
- **Production Build**: `npm run build`

---

## ⚠️ Troubleshooting & Support

| Issue | Resolution |
| :--- | :--- |
| **Login Redirect Loops** | Verify that both URL and Key are correct in `.env.local` and that the `/api/auth/callback` is authorized in Supabase. |
| **Missing Profiles/Data** | Ensure BOTH migration files have been successfully applied to your Supabase instance. |
| **Avatar Upload Failures** | Confirm the `avatars` storage bucket exists and is set to "Public". |
| **Docker Build Failures** | Ensure Docker Desktop is active and `.env.local` is fully populated. |

---

## 🛤️ Future Roadmap

- **Enhanced Notifications**: Dynamic UI for the existing notifications engine.
- **Group Networks**: Expansion from 1:1 messaging to collective group channels.
- **Advanced Metadata**: Location and Industry-based mentoring filters.
- **Admin Coordinator Panel**: Dedicated views for portal administrators.

---

*This project is built with precision and a commitment to architectural excellence.*
