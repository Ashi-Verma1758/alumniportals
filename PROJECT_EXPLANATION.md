# Project Explanation

## What This Project Is

This project is an alumni networking portal built with Next.js and Supabase. It gives alumni a single place to:

- create and maintain a public profile
- search for other alumni by skill, company, or batch
- send direct messages
- create and RSVP to events

The app is designed to feel like a modern product rather than a simple alumni directory. It combines server-rendered pages, client-side interactivity, and a Supabase backend with auth, database, storage, and realtime features.

## Main Tech Stack

- `Next.js 16` with the App Router
- `TypeScript`
- `React 19`
- `Supabase`
  - Auth
  - Postgres
  - Realtime
  - Storage
- `@tanstack/react-query` for client-side data fetching and cache updates
- `Tailwind CSS 4`
- `react-hook-form` and `zod` for forms and validation
- `sonner` for toast notifications

## High-Level Architecture

The app has three main layers:

### 1. UI Layer

The UI lives mostly under `app/` and `components/`.

- `app/` contains routes such as `/login`, `/dashboard`, `/search`, `/messages`, and `/events`
- `components/` contains reusable UI and feature-specific building blocks
- `components/providers/app-providers.tsx` sets up React Query and toast notifications

### 2. App Logic Layer

The app logic lives mostly under `lib/` and `hooks/`.

- `lib/auth.ts` centralizes authentication checks for pages and API routes
- `lib/server-data.ts` loads and shapes server-side data from Supabase
- `lib/validations.ts` contains Zod schemas for forms, route params, and API payloads
- `hooks/use-message-realtime.ts` listens for live message inserts and updates the UI cache

### 3. Backend Layer

Supabase is the backend.

- Auth stores users and sessions
- Postgres stores profiles, conversations, messages, events, RSVPs, and notifications
- SQL functions support search, conversation creation, and marking messages as read
- Row Level Security restricts access to the correct records
- Storage holds public avatar images

## How Authentication Works

Authentication is handled by Supabase and is integrated in both server and client contexts.

### Server-side auth

- `lib/supabase/server.ts` creates a Supabase server client using Next.js cookies
- `lib/auth.ts` provides:
  - `getOptionalUser()` for pages that can render with or without a logged-in user
  - `requireUser()` for protected server pages
  - `requireApiUser()` for protected API routes

### Session updates and route protection

- `lib/supabase/proxy.ts` updates the session on each request
- protected routes are redirected to `/login` when no session exists
- users who are already logged in are redirected away from `/login` and `/signup`

### Client-side auth usage

- `lib/supabase/client.ts` creates the browser Supabase client
- auth forms use the browser client to sign users in or sign them up
- the browser client is also used for realtime subscriptions in messaging

## Main User Flows

### 1. Signup and profile creation

1. A user signs up from `/signup`
2. Supabase creates an auth user
3. A database trigger automatically creates a matching row in `public.profiles`
4. The user can then complete their profile from `/dashboard`

This trigger is defined in the main SQL migration so the app does not need a separate profile creation endpoint during signup.

### 2. Dashboard

The dashboard is the main logged-in home page.

It does four important things:

- loads the current user profile
- shows a profile completeness score
- shows quick metrics like alumni count and conversation count
- renders the profile edit form

The dashboard page uses server-side data loading so users land on a populated screen immediately.

### 3. Search

The search page is the alumni directory.

- the UI lives in `components/profiles/search-directory.tsx`
- it uses React Query on the client
- it calls `GET /api/search`
- the API route validates query params with Zod
- the API route calls the SQL function `search_profiles`

This keeps search logic in the database, where full-text search and indexed filtering are fast and easy to evolve.

### 4. Messaging

Messaging combines server data, client state, API routes, and realtime updates.

Flow:

1. The `/messages` page renders the messaging shell
2. `GET /api/messages` loads conversation summaries
3. Selecting a thread loads its message history
4. Sending a message uses `POST /api/messages`
5. If a thread does not exist yet, the API calls the SQL function `ensure_conversation`
6. New messages are inserted into `public.messages`
7. `hooks/use-message-realtime.ts` listens for new message inserts and updates React Query caches live

This gives the app near-instant conversation updates without a manual refresh.

### 5. Events

The events module allows authenticated users to:

- list upcoming events
- create new events
- edit events they created
- delete events they created
- RSVP or un-RSVP

Important routes:

- `GET /api/events`
- `POST /api/events`
- `PATCH /api/events/[id]`
- `DELETE /api/events/[id]`
- `POST /api/events/[id]/rsvp`

The event feed is hydrated with creator profile previews and RSVP counts using `lib/server-data.ts`.

## Important Directories

### `app/`

This is the Next.js App Router layer.

- public routes:
  - `/`
  - `/login`
  - `/signup`
  - `/profile/[id]`
- protected routes:
  - `/dashboard`
  - `/search`
  - `/messages`
  - `/events`
- `app/api/` contains server route handlers used by the client

### `components/`

This contains the presentational and interactive UI pieces.

- `auth/` for login and signup forms
- `dashboard/` for shell and summary cards
- `profiles/` for profile editing, profile cards, and search UI
- `messages/` for inbox and chat UI
- `events/` for the event board
- `providers/` for global app providers
- `ui/` for reusable primitives such as buttons, cards, badges, inputs, and avatars

### `lib/`

This contains the application logic and shared utilities.

- `auth.ts` for auth helpers
- `server-data.ts` for server-side queries and data shaping
- `selects.ts` for reusable Supabase select strings
- `validations.ts` for Zod schemas
- `supabase/` for browser and server Supabase clients
- `messages.ts` for conversation cache merging helpers
- `api-client.ts` for fetch wrappers used by client components

### `hooks/`

Currently this mainly contains the realtime message hook.

### `supabase/migrations/`

This is the source of truth for backend schema and database-side logic.

Important migrations currently include:

- `20260330170000_initial_alumni_portal.sql`
- `20260331153000_fix_message_function_current_user_conflict.sql`

### `scripts/`

This contains local utility scripts. Right now it includes a demo data seeder:

- `scripts/seed-demo-users.mjs`

You can run it with:

```bash
npm run seed:demo
```

## Database Design

The project uses Supabase Postgres with a schema centered around a few core tables:

- `profiles`
  - one row per auth user
  - stores public alumni data such as name, email, batch, company, skills, bio, and avatar
- `conversations`
  - one row per two-person chat
  - stores participants and last activity timestamps
- `messages`
  - stores direct messages between two participants
- `events`
  - stores alumni events
- `event_rsvps`
  - stores which users are attending which events
- `notifications`
  - stores generated notifications such as new message alerts

## Why SQL Functions Are Used

The project pushes some business logic into the database:

- `search_profiles(...)`
  - handles full-text and filtered alumni search
- `ensure_conversation(uuid)`
  - creates or reuses the correct two-person conversation
- `mark_conversation_read(uuid)`
  - marks unread messages as read
- `list_conversation_summaries()`
  - returns a message-sidebar-friendly shape with last message and unread counts

This approach keeps the API routes thinner and lets Postgres handle logic that is closely tied to relational data.

## Security Model

Security is a major part of the design.

The project uses Row Level Security on key tables so users only see or modify what they are allowed to.

Examples:

- profiles are publicly readable, but users can only update their own profile
- only conversation participants can read their conversations
- only the sender can insert a message on their own behalf
- authenticated users can view events
- only the event creator can update or delete that event
- users can RSVP only for themselves
- avatar uploads are restricted to the authenticated user’s own storage folder

## How Data Moves Through the App

A common pattern in this codebase is:

1. a page renders on the server with the server Supabase client
2. the user interacts with a client component
3. the client component calls an API route
4. the API route validates input with Zod
5. the API route reads or writes data in Supabase
6. React Query updates or invalidates local cache
7. realtime subscriptions fill in live updates where needed

This keeps the UI responsive while still preserving server-side correctness and auth checks.

## Good Starting Points for a New Developer

If you want to understand the project quickly, start with these files:

- `README.md`
- `PROJECT_EXPLANATION.md`
- `app/layout.tsx`
- `lib/auth.ts`
- `lib/server-data.ts`
- `lib/validations.ts`
- `app/api/messages/route.ts`
- `app/api/search/route.ts`
- `supabase/migrations/20260330170000_initial_alumni_portal.sql`

## How To Run the Project

```bash
npm install
npm run dev
```

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

To populate sample alumni users for testing:

```bash
npm run seed:demo
```

## Where To Extend the Project

Some natural next improvements would be:

- richer notifications UI using the existing `notifications` table
- group conversations instead of only one-to-one chat
- stronger search filters such as location, industry, or mentoring availability
- admin tooling for alumni coordinators
- analytics around event engagement and directory usage

## Summary

This project is a full-stack alumni network product with:

- server-rendered Next.js pages
- client-side React Query interactions
- Supabase auth and database logic
- realtime messaging updates
- a database-first security model using RLS

The codebase is organized clearly enough that you can usually trace any feature through:

`route page -> client component -> API route -> Supabase query or SQL function`
