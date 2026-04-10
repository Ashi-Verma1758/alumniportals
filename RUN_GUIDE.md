# Alumni Networking Portal Run Guide

This guide covers the fastest way to run the project locally.

## 1. Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- A Supabase project
- Docker Desktop or Docker Engine, if you want to build and run the app in a container

## 2. Install dependencies

Open PowerShell in the project root and run:

```powershell
npm install
```

## 3. Create local environment variables

Copy the example file:

```powershell
Copy-Item .env.local.example .env.local
```

Set these values inside `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

## 4. Set up Supabase

Create a Supabase project, then do the following in the Supabase dashboard:

1. Go to `Auth > Sign In / Providers`.
2. Enable Email auth.
3. Optional: enable Google auth if you want OAuth login.
4. Add these redirect URLs in `Auth > URL Configuration`:

```text
http://localhost:3000/api/auth/callback
https://your-production-domain.com/api/auth/callback
```

## 5. Apply the database schema

Use the SQL files in:

- `supabase/migrations/`

You can apply it in either of these ways:

### Option A: Supabase SQL Editor

1. Open the SQL Editor in Supabase.
2. Paste the contents of the migration file.
3. Run it once.

### Option B: Supabase CLI

If you already linked the project with the CLI:

```powershell
supabase db push
```

## 6. Start the app

Run the development server:

```powershell
npm run dev
```

Then open:

```text
http://localhost:3000
```

## 7. Build and run with Docker

Make sure Docker Desktop is running before you run these commands.

The image now includes the app's env file, so once you build it, teammates only need a single `docker run` command.

### Build the portable image

```powershell
docker build -t alumni-networking-portal .
```

The build will fail early if `.env.local` is missing or either required Supabase value is empty.

### Run the image locally

```powershell
docker run --rm -p 3000:3000 alumni-networking-portal
```

Then open:

```text
http://localhost:3000
```

## 8. First-time flow

1. Create an account on `/signup`.
2. Confirm the email if your Supabase auth settings require it.
3. Log in.
4. Complete your profile on `/dashboard`.
5. Test the main modules:

- `/search`
- `/messages`
- `/events`
- `/profile/[id]`

## 9. Useful checks

Run these before shipping changes:

```powershell
npm run typecheck
npm run lint
npm run build
```

## 10. Common issues

### Login redirects back to login

Check that:

- `.env.local` has the correct Supabase URL and anon key
- the callback URL is added in Supabase auth settings
- the database migration has been applied

### Profiles, messages, or events fail to load

Check that:

- the SQL migration ran successfully
- Row Level Security policies were created
- you are logged in with a valid session

### Avatar upload fails

Check that:

- the `avatars` bucket exists
- the storage policies from the migration were created
- the file is PNG, JPG, or WebP and under 1 MB

### Docker build fails before it starts

Check that:

- Docker Desktop is running
- the Docker Engine is available
- you are running the commands from the project root

### Dockerized app starts but cannot reach Supabase

Check that:

- `.env.local` contained the correct values when the image was built
- you rebuilt the image after changing `.env.local`
