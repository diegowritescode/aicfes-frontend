<div align="center">

<img src="brand/aicfes-logo.svg" alt="AICFES" height="64">

**Put a price on opening Instagram.**

Exam prep for the Colombian Saber 11 that charges you, in questions, for
the apps that take your study time.

[Live](https://aicfes.deviego.xyz) ·
[Download for Android](https://github.com/diegowritescode/aicfes-frontend/releases/latest) ·
[API](https://github.com/diegowritescode/aicfes-backend) ·
[Leer en español](README.es.md)

</div>

---

## What this is

Diego bought 1,118 PDFs in a year and a half and opened three of them. The
material was never the problem. What was missing was something that stopped
him at the exact moment of reaching for Instagram.

So AICFES is not another question bank. The question bank is the easy half.
The product is the toll: you choose which apps to block, and when you open
one, it does not open. Five questions appear instead — drawn from the topics
you are actually getting wrong. Answer them and you get fifteen minutes of
use, not of clock.

There is no pass mark. A wrong answer adds one question, up to eight, so
guessing costs more than thinking. The explanation after each one is where
the learning happens.

## This repository

Two products, two branches, one brand.

| Branch | What it is | Where it runs |
|---|---|---|
| **`main`** | The web app — React 18 + Vite | [aicfes.deviego.xyz](https://aicfes.deviego.xyz) |
| **`movil`** | The Android app — React Native + Expo, in [`movil/`](movil/) | [APK releases](https://github.com/diegowritescode/aicfes-frontend/releases) |

The toll only exists on Android: pausing another app is not something iOS
permits without Apple's approval. Everything else — training, practice
sittings, duels, error review — runs in the browser with nothing installed.

You are reading the web README. The app has its own:
[`movil/README.md`](movil/README.md) and
[`movil/ARQUITECTURA.md`](movil/ARQUITECTURA.md). Active app development
happens on the `movil` branch.

## What works today

Stated plainly, because a README that oversells is worse than no README.

- **The toll**, on Android, measured on a real phone — no device admin
  permission required.
- **Training** — single area, mixed sections, or free choice, 1 to 20
  questions.
- **Practice sittings** that mirror a real Saber 11: five areas weighted
  officially, scaled to the time the learner has.
- **Duels** — head to head against a friend, and a time trial under the
  real exam's 64 seconds per question.
- **Error review** — every question you got wrong comes back until it
  does not.
- **Daily question**, achievements, friends, and a weekly report the model
  writes from your own numbers.
- **Browser notifications** (Web Push) for duels, streaks and reminders.
- **Not on Google Play yet.** The APK installs from the release page.
- **No iPhone app.** See above.

## Stack

React 18 · TypeScript · Vite 5 · Tailwind · shadcn/ui · React Query ·
React Router · Zod · Three.js (the landing's 3D scene) · Framer Motion ·
Vitest

**31,400 lines** of TypeScript on `main`, **314 tests**, typecheck and
lint clean in CI on every push.

## Running it

Node 22 — what CI builds on.

```bash
npm ci
cp .env.example .env.local    # point VITE_API_URL at the API
npm run dev                   # http://localhost:8080
```

```bash
npm run verificar             # typecheck + lint + tests, what CI runs
npm test                      # tests alone
npm run build                 # production bundle
```

You need [the API](https://github.com/diegowritescode/aicfes-backend)
running for anything past the landing page.

## How it is laid out

```
src/
  pages/              one file per route, 31 of them
  pages/landing/      the public landing, with its 3D scene
  features/
    peaje/            the toll: what it costs, and what unlocks
    duelos/           duels and time pressure
    repaso/           error review
    panel/            the dashboard's rules and maths
    avisos/           Web Push, and the five browser states
    informe/          the weekly report
  shared/ui/          design tokens, atoms, organisms
brand/                logo, symbol, app icons, and the scripts that build them
movil/                the React Native app, with its own README
```

Code, filenames and commits are in Spanish. The product is Colombian, its
learners are Colombian, and the domain words — *peaje*, *simulacro*,
*repaso* — have no honest English equivalent that a Colombian teenager
would recognise. Docs are bilingual; the code is not.

## Deployment

A static bundle served by an unprivileged nginx, built once in CI and
deployed by commit SHA behind Traefik.

`VITE_API_URL` is a build argument, not a runtime variable: a static bundle
has no server to read configuration from, so the API origin is compiled in
and the image is per-environment.

## Docs

[`docs/`](docs/README.md) holds the integration notes — what the web expects
from the API, each page carrying the date it was last checked against
running code. Architecture and decisions live in
[the API's repo](https://github.com/diegowritescode/aicfes-backend/tree/main/docs).

## Brand

[`brand/`](brand/) holds the logo, the symbol, the favicon and the Android
icons, plus the scripts that generate them from source. See
[`brand/README.md`](brand/README.md).

The symbol is an **A with a barrier across it** — the toll, which is the
whole product in one shape.

## License

**All rights reserved.** See [LICENSE](LICENSE). The source is published so
it can be read and reviewed; it is not published for reuse. AICFES is an
operating product.
