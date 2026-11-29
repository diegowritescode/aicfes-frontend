// The AICFES landing: a 3D story of one afternoon (the tower of PDFs, the phone, the toll, the
// fifteen minutes) that moves with the scroll, then scenes that explain the toll's rules, and the
// call to download. Every word is in copy.ts.
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { APK_URL, DISCLAIMER, HERO, MOMENTS, NAV } from "./copy";
import { ease, onStory, startStory, story } from "./story";
import { Sections } from "./sections/Sections";
import { Words } from "./ui/Words";
import "./landing.css";

const Scene = lazy(() => import("./scene/Scene").then((m) => ({ default: m.Scene })));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** AICFES's mark: an A whose crossbar is a toll barrier, lifted, with its light on (brand/). */
export function Mark({ className = "mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path className="mark-legs" d="M14.5 52.5L32 12.5L49.5 52.5" fill="none" strokeWidth="8.6" strokeLinecap="round" strokeLinejoin="round" />
      <path className="mark-bar" d="M21 37.6L55.2 27.6" fill="none" strokeWidth="6.2" strokeLinecap="round" />
      <circle className="mark-dot" cx="57.4" cy="26.9" r="4.4" />
    </svg>
  );
}

const SECTIONS = NAV.map((n) => n.href.slice(1));

function HeroTitle() {
  const [a, b] = HERO.title;
  return (
    <h1 className="hero-title" aria-label={`${a} ${b.replace(/\*/g, "")}`}>
      <span className="line" style={{ "--i": 0 } as CSSProperties} aria-hidden="true">
        <span>{a}</span>
      </span>
      <span className="line" style={{ "--i": 1 } as CSSProperties} aria-hidden="true">
        <span className="accent hl">{b.replace(/\*/g, "")}</span>
      </span>
    </h1>
  );
}

export default function Landing() {
  const storyRef = useRef<HTMLElement>(null);
  const webgl = useMemo(hasWebGL, []);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => startStory(storyRef.current!), []);
  useEffect(() => {
    // Each caption's heading assembles as its moment arrives.
    const caps = Array.from(document.querySelectorAll<HTMLElement>("[data-caption]"));
    return onStory((t) => {
      caps.forEach((el, k) => {
        const p = story.reduced ? 1 : ease(t, k + 1 - 0.32, k + 1 + 0.08);
        el.style.setProperty("--p", p.toFixed(3));
      });
    });
  }, []);
  useEffect(() => {
    // The phone's screen is drawn with the page fonts, so wait for them (briefly).
    let done = false;
    const go = () => {
      if (!done) {
        done = true;
        setFontsReady(true);
      }
    };
    document.fonts?.ready.then(go, go);
    const t = setTimeout(go, 1800);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".nav");
    const solid = document.querySelector<HTMLElement>(".solid");
    const tones = Array.from(document.querySelectorAll<HTMLElement>(".cycle [data-tone]"));
    const links = Array.from(document.querySelectorAll<HTMLElement>("[data-nav]"));
    const check = () => {
      if (!nav || !solid) return;
      // Which section the reader is in, and how far down the page they are.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      nav.style.setProperty("--read", String(max > 0 ? window.scrollY / max : 0));
      let current = "";
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) current = id;
      }
      links.forEach((a) => a.classList.toggle("on", a.dataset.nav === current));
      if (solid.getBoundingClientRect().top > 64) return void (nav.dataset.over = "scene");
      const under = tones.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 40 && r.bottom > 40;
      });
      nav.dataset.over = under?.dataset.tone === "dark" ? "dark" : "solid";
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  return (
    <div className="landing">
      <div className={`scene-wrap${webgl ? "" : " no-webgl"}`} aria-hidden="true">
        {webgl && fontsReady ? (
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        ) : null}
      </div>

      <header className="nav">
        <div className="nav-pill">
          <a className="brand" href="#inicio" aria-label="AICFES, inicio">
            <Mark />
            <span className="brand-word">AICFES</span>
          </a>
          <nav aria-label="Secciones">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} data-nav={n.href.slice(1)}>
                {n.label}
              </a>
            ))}
          </nav>
          {/* A router Link, not an href to the absolute URL: inside the app this
              is the same origin, and a full reload here throws away the bundle
              the visitor has already downloaded. */}
          <Link className="nav-enter" to="/login">
            Entrar
          </Link>
          <a className="nav-cta" href={APK_URL} target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="long">Descargar para Android</span>
            <span className="short">Descargar</span>
          </a>
          <span className="nav-progress" aria-hidden="true" />
        </div>
      </header>

      <main>
        <section className="story" ref={storyRef} aria-label="La historia de AICFES">
          <div className="block hero" data-block id="inicio">
            <div className="wrap">
              <div className="hero-copy">
                <p className="eyebrow">{HERO.eyebrow}</p>
                <HeroTitle />
                <p className="hero-sub">{HERO.body}</p>
                <div className="actions">
                  <a className="btn primary" href={APK_URL} target="_blank" rel="noopener">
                    {HERO.primary}
                  </a>
                  <a className="btn ghost" href="#momento-1">
                    {HERO.secondary}
                  </a>
                </div>
                <ul className="hero-meta">
                  {HERO.chips.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="cue" aria-hidden="true">
              <span>Baja para ver la historia</span>
              <i />
            </div>
          </div>

          {MOMENTS.map((m, i) => (
            <div key={m.n} className={`block step step-${i + 1}`} data-block id={`momento-${i + 1}`}>
              <div className="wrap">
                <article className="caption" data-caption={i + 1}>
                  <div className="cap-top">
                    <span className="cap-num">{m.n}</span>
                    <span className="kicker">{m.kicker}</span>
                    <span className="cap-dots" aria-hidden="true">
                      {MOMENTS.map((_, d) => (
                        <i key={d} className={d === i ? "on" : d < i ? "done" : undefined} />
                      ))}
                    </span>
                  </div>
                  <Words text={m.title} />
                  <p>{m.text}</p>
                  {m.fine ? <p className="fine">{m.fine}</p> : null}
                </article>
              </div>
            </div>
          ))}
        </section>

        {/* Labels that ride on the 3D scene, placed by it */}
        <div className="labels" aria-hidden="true">
          <div className="label pdfs" data-label="pdfs">
            <b className="num" data-count>
              0
            </b>
            <span>PDFs comprados</span>
            <em>3 abiertos</em>
          </div>
          <div className="label note" data-label="n1">
            <i className="app ig" />
            <span>
              <b>Instagram</b> 3 historias nuevas de tus amigos
            </span>
          </div>
          <div className="label note" data-label="n2">
            <i className="app ig" />
            <span>
              <b>Instagram</b> A 12 personas les gustó tu foto
            </span>
          </div>
          <div className="label note" data-label="n3">
            <i className="app tt" />
            <span>
              <b>TikTok</b> Hay videos nuevos para ti
            </span>
          </div>
        </div>

        <div className="solid">
          <Sections />
          <footer className="foot">
            <div className="wrap foot-row">
              <span className="brand-sm">
                <Mark /> AICFES
              </span>
              <span>Colombia · 2026</span>
              <span className="foot-note">{DISCLAIMER}</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
