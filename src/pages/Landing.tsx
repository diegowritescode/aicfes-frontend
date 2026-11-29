import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HeroScene } from '@/components/brand/HeroScene';
import { HeroLines } from '@/components/brand/HeroLines';
import { ILUSTRACIONES } from '@/components/brand/Ilustraciones';
import { Logo } from '@/components/brand/Logo';
import { Reveal } from '@/components/brand/Reveal';
import {
  closing,
  disclaimer,
  faq,
  features,
  hero,
  navLinks,
  problem,
  simulacro,
  steps,
  ticker,
} from './landing/copy';


/** The five exam areas, each with its illustration and accent. */
const AREAS = [
  /* The area's own colour, not a generic wash. The five cards used
     to carry blue-to-cyan gradients that said nothing about which
     subject they were; `colorDeArea` is the identity a learner
     already reads in the progress chart. */
  { id: 'MAT' as const, nombre: 'Matemáticas', n: 50, acento: 'bg-area-MAT' },
  { id: 'LC' as const, nombre: 'Lectura Crítica', n: 41, acento: 'bg-area-LC' },
  { id: 'CN' as const, nombre: 'Ciencias Naturales', n: 58, acento: 'bg-area-CN' },
  { id: 'SOC' as const, nombre: 'Sociales y Ciudadanas', n: 50, acento: 'bg-area-SOC' },
  { id: 'ING' as const, nombre: 'Inglés', n: 55, acento: 'bg-area-ING' },
];

/** Cards that lift and tilt toward the cursor. */
function TarjetaArea({ area, i }: { area: (typeof AREAS)[number]; i: number }) {
  const Ilustracion = ILUSTRACIONES[area.id];
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      className={`group relative overflow-hidden rounded-medio border border-linea bg-gradient-to-br ${area.acento} p-6`}
    >
      <div className="h-28 w-full">
        <Ilustracion className="transition-transform duration-500 group-hover:scale-105" />
      </div>
      <h3 className="mt-5 text-[17px] font-bold tracking-tight text-texto">{area.nombre}</h3>
      <p className="mt-1 text-[13px] text-texto-apagado">
        <span className="font-bold text-acento-texto">{area.n}</span> preguntas en el examen real
      </p>
    </motion.article>
  );
}


/** A floating label with a small arrow pointing back at the orb. */
function Pildora({
  children,
  className = '',
  flecha,
}: {
  children: React.ReactNode;
  className?: string;
  flecha: 'izquierda' | 'derecha';
}) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute hidden items-center gap-1.5 rounded-lg bg-capa px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap text-texto shadow-[0_4px_16px_-4px_rgba(15,23,42,0.18)] sm:inline-flex ${className}`}
    >
      {flecha === 'izquierda' && <span aria-hidden className="text-acento-texto">◂</span>}
      {children}
      {flecha === 'derecha' && <span aria-hidden className="text-acento-texto">▸</span>}
    </motion.span>
  );
}

/** A section label: a short rule and a word, as the reference uses. */
function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className={`mb-4 inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] uppercase ${
        light ? 'text-acento-suave' : 'text-acento-texto'
      }`}
    >
      <span className={`h-px w-7 ${light ? 'bg-acento-suave' : 'bg-acento'}`} />
      {children}
    </p>
  );
}

/**
 * A mocked-up question, built in HTML rather than a screenshot, so it
 * stays sharp at any size and weighs nothing.
 */
function QuestionMock() {
  return (
    <div className="w-full max-w-md rounded-medio border border-linea bg-capa p-5 shadow-[0_20px_40px_-10px_hsl(248_30%_40%/0.30)]">
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-pildora bg-acento-suave px-2.5 py-1 text-[11px] font-semibold text-acento-texto">
          Matemáticas
        </span>
        <span className="text-[11px] text-texto-apagado">Pregunta 3 de 10</span>
      </div>
      <p className="mb-3 rounded-lg bg-capa-alta p-3 text-[12.5px] leading-relaxed text-texto-apagado">
        Un pintor cobra 150 000 pesos por pintar una habitación de 4 m por 3 m.
      </p>
      <p className="mb-4 text-[14px] font-semibold text-texto">
        ¿Cuánto cobrará por un salón de 6 m por 5 m?
      </p>
      <div className="space-y-2">
        {[
          ['A', '360 000 pesos', false],
          ['B', '400 000 pesos', false],
          ['C', '375 000 pesos', true],
          ['D', '385 000 pesos', false],
        ].map(([letter, text, correct]) => (
          <div
            key={letter as string}
            className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] ${
              correct
                ? 'border-ganado bg-ganado font-medium text-texto'
                : 'border-linea text-texto-apagado'
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-pildora text-[11px] font-bold ${
                correct ? 'bg-ganado text-texto' : 'bg-capa-alta text-texto-apagado'
              }`}
            >
              {letter as string}
            </span>
            {text as string}
            {correct ? <span className="ml-auto text-[11px] font-semibold text-ganado">✓</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navigation ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-linea bg-capa backdrop-blur-lg">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3">
          <Link
            to="/"
            aria-label="AICFES, inicio"
            className="inline-flex min-h-control items-center rounded-medio outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2 focus-visible:ring-offset-capa"
          >
            <Logo />
          </Link>
          <div className="hidden items-center gap-7 lg:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="inline-flex min-h-control items-center text-[13.5px] font-medium text-texto-apagado transition-colors hover:text-acento-texto"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="inline-flex min-h-control items-center rounded-lg px-4 text-[13.5px] font-semibold text-texto transition-colors hover:text-acento-texto"
            >
              Entrar
            </Link>
            <Link
              to="/registro"
              className="inline-flex min-h-control items-center rounded-lg bg-acento px-4 text-[13.5px] font-semibold text-sobre-acento shadow-[0_10px_24px_-6px_hsl(248_30%_40%/0.25)] transition-transform hover:scale-[1.03]"
            >
              Crear cuenta
            </Link>
          </div>
        </nav>
      </header>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="hero-wash relative overflow-hidden">
        <HeroLines className="absolute inset-x-0 bottom-0 h-full w-full" />

        <div className="relative mx-auto max-w-4xl px-5 pt-16 pb-20 text-center lg:pt-20 lg:pb-28">
          {/* The orb floats above the headline, with the pills
              pointing at it, as in the reference. */}
          <div className="relative mx-auto mb-7 h-[190px] w-[190px] lg:h-[230px] lg:w-[230px]">
            <HeroScene className="h-full w-full" />

            <Pildora className="-left-24 top-10 lg:-left-40" flecha="derecha">
              5 áreas
            </Pildora>
            <Pildora className="-right-20 top-6 lg:-right-36" flecha="izquierda">
              254 preguntas
            </Pildora>
            <Pildora className="-left-16 bottom-6 lg:-left-32" flecha="derecha">
              Gratis
            </Pildora>
            <Pildora className="-right-16 bottom-10 lg:-right-28" flecha="izquierda">
              Verificado
            </Pildora>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="mb-6 inline-flex items-center gap-2 rounded-pildora border border-white/70 bg-capa py-1.5 pr-3.5 pl-1.5 text-[12.5px] font-medium text-texto-apagado shadow-sm backdrop-blur">
              <span className="rounded-pildora bg-acento px-2.5 py-1 text-[11px] font-bold text-white">
                Nuevo
              </span>
              {hero.eyebrow}
              <span aria-hidden className="text-texto-apagado">›</span>
            </p>

            <h1 className="text-[clamp(2.3rem,6vw,4rem)] leading-[1.05] font-extrabold tracking-tight text-texto">
              {hero.titleLine1}
              <br />
              <span className="text-acento-texto">{hero.titleLine2}</span>
              <br />
              {hero.titleAccent}
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-[15.5px] leading-relaxed text-texto-apagado">
              {hero.body}
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/registro"
                className="rounded-pildora bg-acento px-7 py-3 text-[14.5px] font-semibold text-white shadow-[0_8px_24px_-8px_hsl(var(--brand-bright))] transition-transform hover:scale-[1.03]"
              >
                {hero.primary}
              </Link>
              <a
                href="#como"
                className="rounded-pildora border border-acento bg-capa px-6 py-3 text-[14.5px] font-semibold text-acento-texto backdrop-blur transition-colors hover:bg-capa"
              >
                {hero.secondary}
              </a>
            </div>
          </motion.div>
        </div>

        {/* The trust bar, on white as in the reference. */}
        <div className="relative border-t border-linea bg-capa py-7">
          <p className="mb-5 text-center text-[12.5px] text-texto-apagado">
            Construido sobre los cuadernillos oficiales del Saber 11
          </p>
          <ul className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-9 gap-y-4 px-5">
            {ticker.slice(0, 6).map((t) => (
              <li key={t} className="text-[13.5px] font-semibold text-texto-apagado">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── The problem ────────────────────────────────────────── */}
      <section id="problema" className="border-b border-linea bg-capa py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <Eyebrow>{problem.eyebrow}</Eyebrow>
            <h2 className="max-w-3xl text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-extrabold tracking-tight text-texto">
              {problem.title}{' '}
              <span className="text-acento-texto">{problem.titleAccent}</span>
            </h2>
            <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-texto-apagado">
              {problem.body}
            </p>
          </Reveal>

          <div className="mt-14 grid gap-px overflow-hidden rounded-medio bg-linea sm:grid-cols-2 lg:grid-cols-4">
            {problem.stats.map((s, i) => (
              <Reveal key={s.value} delay={i * 90}>
                <div className="h-full bg-capa p-6">
                  <p className="text-[2.6rem] leading-none font-extrabold tracking-tight text-acento-texto">
                    {s.value}
                  </p>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-texto-apagado">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── The five areas ─────────────────────────────────────── */}
      <section className="border-b border-linea bg-capa py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <Eyebrow>Las cinco áreas</Eyebrow>
            <h2 className="max-w-3xl text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-extrabold tracking-tight text-texto">
              Todo lo que evalúa el Saber 11,{' '}
              <span className="text-acento-texto">
                con el peso que tiene de verdad.
              </span>
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AREAS.map((area, i) => (
              <TarjetaArea key={area.id} area={area} i={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────────── */}
      <section id="como" className="border-b border-linea py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <Eyebrow>{steps.eyebrow}</Eyebrow>
            <h2 className="max-w-3xl text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-extrabold tracking-tight text-texto">
              {steps.title}{' '}
              <span className="text-acento-texto">{steps.titleAccent}</span>
            </h2>
          </Reveal>

          <div className="mt-14 space-y-4">
            {steps.items.map((step, i) => (
              <Reveal key={step.n} delay={i * 80}>
                <article
                  className={`grid gap-6 rounded-medio p-7 sm:grid-cols-[auto_1fr] sm:p-9 ${
                    i % 2 === 0
                      ? 'bg-acento text-sobre-acento'
                      : 'border border-linea bg-capa'
                  }`}
                >
                  <span
                    className={`text-[2.8rem] leading-none font-extrabold tracking-tight ${
                      i % 2 === 0 ? 'text-acento-suave' : 'text-linea'
                    }`}
                  >
                    {step.n}
                  </span>
                  <div>
                    <h3
                      className={`text-[1.35rem] font-bold tracking-tight ${
                        i % 2 === 0 ? 'text-white' : 'text-texto'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`mt-2.5 max-w-2xl text-[15px] leading-relaxed ${
                        i % 2 === 0 ? 'text-white/85' : 'text-texto-apagado'
                      }`}
                    >
                      {step.body}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── What is inside ─────────────────────────────────────── */}
      <section className="border-b border-linea bg-fondo py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal className="text-center">
            <Eyebrow>{features.eyebrow}</Eyebrow>
            <h2 className="mx-auto max-w-3xl text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-extrabold tracking-tight text-texto">
              {features.title}{' '}
              <span className="text-acento-texto">{features.titleAccent}</span>
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.items.map((f, i) => (
              <Reveal key={f.title} delay={(i % 4) * 70}>
                <article className="h-full rounded-medio border border-linea bg-capa p-6 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.12)] transition-all hover:-translate-y-1 hover:border-acento hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.3)]">
                  <h3 className="text-[15px] font-bold text-texto">{f.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-texto-apagado">{f.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Simulations ────────────────────────────────────────── */}
      <section id="simulacros" className="border-b border-linea bg-capa py-20 lg:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>{simulacro.eyebrow}</Eyebrow>
            <h2 className="text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-extrabold tracking-tight text-texto">
              {simulacro.title}{' '}
              <span className="text-acento-texto">{simulacro.titleAccent}</span>
            </h2>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-texto-apagado">
              {simulacro.body}
            </p>
            <Link
              to="/registro"
              className="mt-8 inline-block rounded-pildora bg-acento px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_8px_24px_-8px_hsl(var(--brand-bright))] transition-transform hover:scale-[1.03]"
            >
              Hacer un simulacro
            </Link>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-medio border border-linea bg-capa-alta p-6">
              <p className="mb-5 text-[11px] font-bold tracking-[0.16em] text-texto-apagado uppercase">
                Estructura del examen real
              </p>
              <ul className="space-y-3.5">
                {simulacro.areas.map((a) => (
                  <li key={a.area}>
                    <div className="mb-1.5 flex items-baseline justify-between">
                      <span className="text-[14px] font-semibold text-texto">{a.area}</span>
                      <span className="text-[13px] font-bold text-acento-texto tabular-nums">{a.n}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-pildora bg-linea">
                      <div
                        className="h-full rounded-pildora bg-acento"
                        style={{ width: `${(a.n / 58) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-linea pt-4 text-[12.5px] text-texto-apagado">
                {simulacro.note}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────── */}
      <section id="faq" className="border-b border-linea py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-5">
          <Reveal>
            <Eyebrow>{faq.eyebrow}</Eyebrow>
            <h2 className="text-[clamp(1.9rem,4vw,2.9rem)] leading-tight font-extrabold tracking-tight text-texto">
              {faq.title}
            </h2>
          </Reveal>

          <div className="mt-10 space-y-3">
            {faq.items.map((item, i) => (
              <Reveal key={item.q} delay={i * 60}>
                <details className="group rounded-medio border border-linea bg-capa px-5 py-4 transition-colors open:border-acento">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-texto">
                    {item.q}
                    <span
                      aria-hidden
                      className="shrink-0 text-xl leading-none text-acento-texto transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-texto-apagado">{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-acento py-20 lg:py-28">
        <div aria-hidden className="grid-paper absolute inset-0 opacity-20" />
        <Reveal className="relative mx-auto max-w-3xl px-5 text-center">
          <h2 className="text-[clamp(2rem,5vw,3.2rem)] leading-tight font-extrabold tracking-tight text-white">
            {closing.title}{' '}
            <span className="text-acento-suave">{closing.titleAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[16.5px] text-white/85">{closing.body}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/registro"
              className="rounded-pildora bg-capa px-8 py-3.5 text-[15px] font-bold text-acento-texto shadow-xl transition-transform hover:scale-[1.03]"
            >
              {closing.primary}
            </Link>
            <Link
              to="/login"
              className="rounded-pildora border border-white/40 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-capa"
            >
              {closing.secondary}
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t border-linea bg-capa py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="max-w-md text-[12px] leading-relaxed text-texto-apagado">{disclaimer}</p>
        </div>
      </footer>
    </div>
  );
}
