<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/aicfes-mark-white.svg" />
  <img src="brand/aicfes-mark.svg" width="76" alt="AICFES" />
</picture>

# AICFES

**Put a price on opening Instagram.**

Exam prep for the Colombian Saber 11 that charges you, in questions, for the apps
that take your study time.

[![CI](https://github.com/diegowritescode/aicfes-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/diegowritescode/aicfes-frontend/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/live-aicfes.deviego.xyz-5643cf)](https://aicfes.deviego.xyz)
[![Android](https://img.shields.io/github/v/release/diegowritescode/aicfes-frontend?label=android&color=34d399)](https://github.com/diegowritescode/aicfes-frontend/releases/latest)
[![Tests](https://img.shields.io/badge/tests-314-7a69ec)](src/)
[![License](https://img.shields.io/badge/license-proprietary-555)](LICENSE)

[**Live**](https://aicfes.deviego.xyz) ·
[Download for Android](https://github.com/diegowritescode/aicfes-frontend/releases/latest) ·
[The API](https://github.com/diegowritescode/aicfes-backend) ·
[Docs](docs/README.md) ·
[Leer en español](README.es.md)

<img src="docs/assets/readme/landing.jpg" alt="AICFES's landing: a 3D desk where a phone sits beside the laptop, with the headline «Instagram siempre gana. Hasta que le pones peaje.»" width="100%" />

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

## How the toll works

```mermaid
flowchart LR
    A["You open Instagram"] --> B{"Is it on your<br/>blocked list?"}
    B -->|no| Z((It opens))
    B -->|yes| C["5 questions<br/>from the topics<br/>you fail most"]
    C --> D{"Answered?"}
    D -->|wrong| E["+1 question<br/>up to 8"]
    E --> C
    D -->|all of them| F["15 minutes<br/>of use, not of clock"]
    F --> Z
    C -.->|every answer| G[("Your error bank<br/>feeds tomorrow's<br/>questions")]
```

There is no pass mark: answering is what pays. A wrong answer adds a
question rather than locking you out, so guessing costs more than thinking,
and the explanation after each one is where the learning happens. The timer
only runs while the blocked app is open — close Instagram at three minutes
and twelve are still yours.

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

## What a learner gets

| Where | What it does |
|---|---|
| **The toll** | Android only. You pick the apps; opening one costs five questions from the topics you fail most, and buys fifteen minutes of use |
| **Training** | One area, mixed sections, or free choice — 1 to 20 questions, with the explanation after each |
| **Practice sittings** | A real Saber 11's shape: five areas at their official weights, scaled to the time you have, graded weakest area first |
| **Duels** | Head to head against a friend, asynchronously, and a time trial under the exam's real 64 seconds per question |
| **Error review** | Every question you got wrong comes back until it does not |
| **Daily question** | One a day, with a streak that forgives one missed day |
| **The weekly report** | The model writes the prose; the API computes every number in it |
| **Notifications** | Web Push in the browser, and native ones in the app: duels, streaks, reminders |
| **Friends** | A friend graph where what one minor sees about another is opt-in, not a default |

## Screens

<table>
  <tr>
    <td valign="top"><img src="docs/assets/readme/login.jpg" width="430" alt="The sign-in screen, with a toll barrier that lifts as each field is filled" /><br/><sub><b>Signing in.</b> The barrier is the product's own metaphor: each field you fill turns a light green, and with both green it lifts. Same shape as the toll, without the questions.</sub></td>
    <td valign="top"><img src="docs/assets/readme/landing-phone.jpg" width="205" alt="The landing at phone width" /><br/><sub><b>At phone width.</b> Where the learners are. The 3D scene measures the real gap between the headline and the steps rather than assuming a fraction of the screen.</sub></td>
  </tr>
</table>

## By the numbers

- **774 tests** across the two repos: 314 here, 460 in
  [the API](https://github.com/diegowritescode/aicfes-backend) — typecheck
  and lint clean in CI on every push.
- **31 routes** and 31,400 lines of TypeScript on `main`; another 31,600 in
  the Android app.
- **37 decision records** in the API's
  [`docs/adr`](https://github.com/diegowritescode/aicfes-backend/tree/main/docs/adr),
  each with its context, the alternatives and what was accepted.
- **25 tables**, every migration verified in CI to build the schema from
  scratch without drifting from it.
- **6 parametric SVG figure templates** — the model names one and supplies
  values; it never draws.
- **2 CI jobs** here, web and mobile, both on every pull request.

## Tech

![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Query](https://img.shields.io/badge/React_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Web Push](https://img.shields.io/badge/Web_Push-FF6F00?style=flat-square&logo=googlechrome&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-009639?style=flat-square&logo=nginx&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Traefik](https://img.shields.io/badge/Traefik-24A1C1?style=flat-square&logo=traefikproxy&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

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

## Documentation

| I want to | Read |
|---|---|
| Understand what AICFES is and where it is going | [Product vision](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/VISION_PRODUCTO.md) |
| Understand how it is built | [Architecture](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/ARQUITECTURA.md) |
| Know what the web expects from the API | [`docs/`](docs/README.md) |
| Know every table and who writes it | [Data model](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/MODELO-DE-DATOS.md) |
| Deploy it, or understand the server | [Infrastructure](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/INFRAESTRUCTURA.md) |
| Know why something is the way it is | [Decision records](https://github.com/diegowritescode/aicfes-backend/tree/main/docs/adr) |
| Build the app, or read its architecture | [`movil/README.md`](movil/README.md) |

Each page in [`docs/`](docs/README.md) carries the date it was last checked
against running code. A note that says «outdated» is worth more than a tidy
page: these are read when something does not work, and a plausible wrong
answer costs more than a missing one.

## Brand

[`brand/`](brand/) holds the logo, the symbol, the favicon and the Android
icons, plus the scripts that generate them from source. See
[`brand/README.md`](brand/README.md).

The symbol is an **A with a barrier across it** — the toll, which is the
whole product in one shape.

<details>
<summary><b>Status, piece by piece</b></summary>

| Piece | State |
|---|---|
| Training, practice sittings, error review | in production, web and Android |
| The toll on Android | measured on a real phone, no device admin permission needed |
| Duels and time trial | in production; the expiry bug fixed 2026-12-01 |
| Daily question, achievements, friends, privacy | in production |
| Weekly report written by the model | in production; the API computes every number |
| Web Push | in production — one subscription per browser, four preference switches |
| Desktop layout, the «Yo» section, notifications | shipped 2026-11-30 |
| Landing, brand and the new type | in production since 2026-11-29 |
| Google Play | not yet; the APK installs from the release page |
| iPhone | not possible without Apple approving app pausing |

</details>

## License

**All rights reserved.** See [LICENSE](LICENSE). The source is published so
it can be read and reviewed; it is not published for reuse. AICFES is an
operating product.
