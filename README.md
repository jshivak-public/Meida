# Meida — Interactive Digital Twin Workspace

A web-based industrial digital twin prototype for exploring factory-floor models and organizing simulation projects. Meida combines a Next.js/TypeScript application, glTF rendering with Three.js and React Three Fiber, and a Supabase-backed project dashboard.

<p align="center"><img src="public/meida-readme.png" alt="Meida project logo on a white background" width="420"></p>

## Features

- Interactive factory-floor viewer with imported GLB assets, orthographic camera controls, mesh highlighting and selection.
- Simulated truck movement through the 3D scene; selected components can be inspected in the UI.
- Blank twin workspace with grid, camera mode and edit-mode controls.
- Supabase account flows and user-scoped project creation, editing and deletion.
- Starter-model and demo routes for exploring the prototype.

The scene uses scripted animation and model metadata. This repo does **not** implement live industrial telemetry ingestion, physics-validated simulation, or production deployment migrations.

## Architecture

```mermaid
flowchart LR
  A["Next.js routes"] --> W["3D workspace / factory viewer"]
  W --> R["React Three Fiber + Three.js"]
  GLB["Local glTF / GLB models"] --> R
  A --> S["Supabase browser client"]
  S --> D["Auth, profiles and projects"]
```

| Technology | Role |
|---|---|
| Next.js / React / TypeScript | Routing, interface and application state |
| Three.js / React Three Fiber / Drei | Rendering and camera controls |
| Supabase | Authentication and project data |
| Tailwind CSS | Styling |

## Run locally

Use a Node.js version compatible with Next.js 16 and install the locked dependencies:

```bash
npm ci
```

Create `.env.local` at the repository root:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

Use a public anon/publishable key, not a service-role secret. The code expects Supabase Auth and `profiles` and `projects` tables. The project queries use `user_id`, `name`, `description`, `is_demo`, `created_at`, and `id`. Provision the schema and row-level security for each user's data before enabling account flows; database migrations are not included.

```bash
npm run dev
npm run lint
npm run build
```

The dev server normally runs on http://localhost:3000. Browse `/login`, `/projects`, `/projects/starter_model` and `/demo` after setup.

## Source guide

| File | Purpose |
|---|---|
| [components/FactoryFloorViewer.tsx](components/FactoryFloorViewer.tsx) | Model loading, object selection and scripted scene animation |
| [components/BlankTwinWorkspace.tsx](components/BlankTwinWorkspace.tsx) | Empty 3D editing workspace and camera controls |
| [app/projects/page.tsx](app/projects/page.tsx) | Account-scoped project CRUD |
| [lib/supabase/client.ts](lib/supabase/client.ts) | Browser client configuration |
| [public/models/](public/models/) | GLB model assets |

## Status

Early digital twin interface prototype. Production authentication policies, sensor integrations and validated simulation models require further work.
