# StudyDeck

A Quizlet-inspired study app built with Next.js 14+, Supabase, and Tailwind CSS.

## Features

- **Two creation modes**: Paste text to auto-parse, or use the structured builder
- **Three study modes**: Flashcards, mixed quiz, and multiple-choice-only
- **Organize**: Folders, search, CRUD operations, set duplication
- **Auth**: Email/password and magic link via Supabase Auth
- **Secure**: Row Level Security on all tables
- **Responsive**: Mobile-first "Apple glass" UI with purple theme

## Tech Stack

- Next.js 14+ (App Router, TypeScript)
- Tailwind CSS + shadcn/ui
- Supabase (Auth, Postgres, RLS)
- dnd-kit for drag-and-drop
- Vitest for testing

## Setup

### 1. Clone and install

```bash
npm install
```

### 2. Supabase project

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration file:
   - `supabase/migrations/001_initial_schema.sql`
3. Copy your project URL and anon key from **Settings > API**

### 3. Environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Tests

```bash
npm test
```

## Deploy to Vercel

1. Push to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Build command: `npm run build`
5. Deploy

## Paste Mode Format

Separate question blocks with blank lines.

**Definitions** (tab-separated):
```
term<TAB>definition
```

**Multiple choice**:
```
What is the capital of France?
London
*Paris
Berlin
```
Mark correct with `*` prefix or `(correct)` suffix. If unmarked, the app prompts you to select.

**Fill in the blank**:
```
The capital of France is ____.
Paris
```

## Project Structure

```
src/
  app/
    (auth)/login, signup, callback
    (app)/dashboard, folders/[id], sets/new, sets/[id], sets/[id]/edit
    (app)/study/[id]/flashcards, quiz, mc
  components/
    glass/          # GlassCard, GlassButton, GlassInput
    sets/           # SetEditor, BuilderQuestion, ParserPreview
    ui/             # shadcn components
  lib/
    parser.ts       # Text parsing logic
    supabase/       # Client and server Supabase clients
  types/
    database.ts     # TypeScript types
supabase/
  migrations/       # SQL schema + RLS policies
```
