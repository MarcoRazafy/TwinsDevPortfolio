"use client";

import { motion, useReducedMotion } from "motion/react";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

/** Générateur pseudo-aléatoire à graine fixe : les mêmes pixels côté serveur et côté navigateur. */
function graine(n: number) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const COULEURS = ["#4ade80", "#2dd4bf", "#86efac", "#38bdf8"];
/** Pixels lumineux autour du slogan, comme les particules du globe (position en %, taille en px, scintillement). */
const PIXELS = (() => {
  const r = graine(7);
  return Array.from({ length: 48 }, () => ({
    x: +(r() * 100).toFixed(2),
    y: +(r() * 100).toFixed(2),
    s: 2 + Math.floor(r() * 3),
    c: COULEURS[Math.floor(r() * COULEURS.length)],
    o: +(0.25 + r() * 0.6).toFixed(2),
    duree: +(2.4 + r() * 3).toFixed(2),
    delai: +(r() * 4).toFixed(2),
  }));
})();

/**
 * Bande « promesse » : le slogan en très grand, révélé mot par mot, « vous surprendre » en dégradé
 * balayé par un reflet et souligné d'un trait qui se dessine. Animations jouées une seule fois.
 */
export default function SloganSection() {
  const reduce = useReducedMotion() ?? false;
  const inView = { once: true, margin: "-20% 0px" } as const;
  const lead = ["Notre", "objectif :"];

  return (
    <section
      id="promesse"
      aria-labelledby="promesse-titre"
      className="relative isolate flex min-h-[60vh] items-center overflow-hidden px-4 pb-6 pt-28 sm:px-8 lg:pb-8 lg:pt-36"
    >
      {/* Fond : halo, trame et pixels, en fondu en haut et en bas pour se raccorder sans bord aux sections voisines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_220px,#000_calc(100%-160px),transparent)]"
      >
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[620px] w-[min(1100px,120vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),rgba(45,212,191,0.08)_55%,transparent)]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(190,255,220,0.16)_1px,transparent_1.4px)] [background-size:28px_28px] opacity-40 [mask-image:radial-gradient(55%_60%_at_50%_50%,#000,transparent)]"
        />

        {/* Pixels lumineux qui scintillent */}
        {PIXELS.map((px, i) => (
          <span
            key={i}
            className="pixel-scintille absolute rounded-[1px]"
            style={{
              left: `${px.x}%`,
              top: `${px.y}%`,
              width: px.s,
              height: px.s,
              background: px.c,
              boxShadow: `0 0 6px ${px.c}`,
              opacity: px.o,
              animationDuration: `${px.duree}s`,
              animationDelay: `${px.delai}s`,
            }}
          />
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center text-center">
        <motion.p
          className="mb-8 flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.2em] text-accent-strong"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={inView}
          transition={{ duration: 0.7, ease: EXPO_OUT }}
        >
          <span aria-hidden className="h-px w-8 bg-gradient-to-r from-transparent to-accent/70" />
          Nos projets
          <span aria-hidden className="h-px w-8 bg-gradient-to-l from-transparent to-accent/70" />
        </motion.p>

        <h2
          id="promesse-titre"
          className="font-[family-name:var(--font-display)] text-[clamp(2.7rem,8vw,6.6rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
        >
          {/* « Notre objectif : », mot par mot */}
          <span className="block text-white/90">
            {lead.map((word, i) => (
              <span key={word} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reduce ? false : { y: "105%", opacity: 0 }}
                  whileInView={{ y: "0%", opacity: 1 }}
                  viewport={inView}
                  transition={{ duration: 0.9, ease: EXPO_OUT, delay: i * 0.12 }}
                >
                  {word}
                </motion.span>
                {i < lead.length - 1 && " "}
              </span>
            ))}
          </span>

          {/* « vous surprendre. » : dégradé balayé par un reflet, puis souligné */}
          <span className="relative mt-1 inline-block">
            <motion.span
              className="relative inline-block bg-[linear-gradient(100deg,#86efac_0%,#4ade80_30%,#ffffff_45%,#2dd4bf_60%,#4ade80_100%)] bg-[length:250%_100%] bg-clip-text pb-[0.1em] text-transparent"
              initial={reduce ? false : { opacity: 0, y: 28, filter: "blur(10px)", backgroundPosition: "100% 50%" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", backgroundPosition: "0% 50%" }}
              viewport={inView}
              transition={{
                duration: 0.9,
                ease: EXPO_OUT,
                delay: 0.3,
                backgroundPosition: { duration: 2.2, ease: "easeInOut", delay: 0.6 },
              }}
            >
              vous surprendre.
            </motion.span>
            <svg
              aria-hidden
              viewBox="0 0 600 40"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-[0.12em] left-[2%] h-[0.32em] w-[96%] overflow-visible"
            >
              <defs>
                <linearGradient id="promesse-trait" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#4ade80" />
                  <stop offset="1" stopColor="#2dd4bf" />
                </linearGradient>
              </defs>
              <motion.path
                d="M6 26C110 10 260 6 380 14c80 5 150 12 214 4"
                fill="none"
                stroke="url(#promesse-trait)"
                strokeWidth="9"
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={inView}
                transition={{ duration: 1.1, ease: EXPO_OUT, delay: 1 }}
              />
            </svg>
          </span>
        </h2>
      </div>
    </section>
  );
}
