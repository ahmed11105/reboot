# PROJECT.md — Reboot Daily Coach

## Project Overview

Reboot is a personal daily coaching engine designed for post-chemo recovery with ADHD. It tells you exactly what to do next, adapts to imperfect days, and uses gamification to build structure without pressure.

All data is stored in localStorage — no accounts, no backend, no data leaving the device.

## Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (base-ui primitives)
- **Lucide React** (icons)
- **date-fns** (time calculations)
- **localStorage** for all data persistence

## Architecture

```
Client-only SPA (all "use client")
├── Decision Engine (lib/engine/)
│   ├── do-this-now.ts — prioritized action queue
│   ├── day-flow.ts    — day mode, targets, progress
│   ├── xp.ts          — XP, levels, streaks, missions
│   └── time.ts        — time utilities
├── Data Store (lib/store.ts)
│   └── localStorage CRUD for all entities
├── Static Data (lib/data/)
│   ├── meals.ts       — 23 meal suggestions (UK-focused)
│   └── exercises.ts   — Push/Pull/Legs gym plan
└── UI (app/(app)/)
    ├── page.tsx        — Dashboard
    ├── meals/          — Meal logging + suggestions
    ├── hydration/      — Water tracking
    ├── movement/       — Walking + gym
    ├── progress/       — XP, level, streaks
    └── settings/       — Day mode, phase, meds info
```

## Key Files

| File | Purpose |
|------|---------|
| `src/app/(app)/page.tsx` | Main dashboard with Do This Now, progress rings, quick actions, missions |
| `src/app/(app)/layout.tsx` | App shell with bottom nav |
| `src/lib/engine/do-this-now.ts` | Priority-based action engine |
| `src/lib/engine/day-flow.ts` | Day mode logic, target calculation |
| `src/lib/engine/xp.ts` | XP system, levels, streaks, daily missions |
| `src/lib/store.ts` | localStorage CRUD for all data |
| `src/lib/data/meals.ts` | 23 meal suggestions with effort/tags |
| `src/lib/data/exercises.ts` | PPL gym plan with safety notes |
| `src/components/dashboard/` | Dashboard components (wake checkin, do-this-now, progress rings, quick actions, day mode) |
| `src/components/nav.tsx` | Bottom navigation bar |

## Design Decisions

- **localStorage over Supabase**: Single-user app, no auth needed, zero friction
- **No streak penalties**: ADHD research shows broken-streak anxiety is counterproductive
- **Dark mode only**: Dashboard/tool app, easier on eyes
- **Compressed day plans**: If you wake at 3pm, the system adapts — no guilt messaging
- **UK-focused meals**: Tesco meal deals, Nando's, beans on toast — realistic options
- **Blood thinner safety**: Movement suggestions avoid high-impact exercises
- **Phase-based movement**: Walking first (Phase 1), gym introduced later (Phase 2)

## User Prompts

### Original Request (2025-03-25)
> [Full prompt preserved in conversation — personal fitness/recovery coaching app with ADHD support, medication tracking, gamification, "Do This Now" engine, post-chemo recovery context]
