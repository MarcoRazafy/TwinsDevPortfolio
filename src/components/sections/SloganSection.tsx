"use client";

import { useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

/** Éclats lumineux autour du slogan (position en %, taille en px, délai en s). */
const SPARKS = [
  { x: 12, y: 22, s: 18, d: 1.1 },
  { x: 86, y: 18, s: 14, d: 1.3 },
  { x: 78, y: 70, s: 22, d: 1.5 },
  { x: 20, y: 74, s: 12, d: 1.25 },
  { x: 50, y: 10, s: 10, d: 1.6 },
  { x: 93, y: 48, s: 10, d: 1.4 },
];

/** Étoile à quatre branches. */
function Spark({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className="drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]">
      <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z" fill="#86efac" />
    </svg>
  );
}

const LIGNE_1 = ["Notre", "objectif :"];
const LIGNE_2 = ["vous", "surprendre."];
const DEGRADE = "linear-gradient(100deg,#86efac 0%,#4ade80 38%,#2dd4bf 72%,#99f6e4 100%)";
/** Demi-profondeur du cube, en em : la lettre est sur la face avant, les autres faces portent la même lettre. */
const DEMI = "0.52em";
/** Les quatre faces qui défilent quand le cube roule vers l'avant (avant, dessus, arrière, dessous). */
const FACES = [`translateZ(${DEMI})`, `rotateX(90deg) translateZ(${DEMI})`, `rotateX(180deg) translateZ(${DEMI})`, `rotateX(-90deg) translateZ(${DEMI})`];

/**
 * Une lettre posée sur un cube (inspiration : les cubes « UX / UI » qu'on fait pivoter).
 * Le cube roule d'un quart de tour par « tour » ; chaque face porte la lettre, donc elle reste lisible à l'arrêt.
 * Le dégradé est découpé lettre par lettre pour rester continu sur toute la ligne.
 */
function Cube({ lettre, index, total, tour, visible, reduce }: { lettre: string; index: number; total: number; tour: number; visible: boolean; reduce: boolean }) {
  const couleur: CSSProperties = {
    backgroundImage: DEGRADE,
    backgroundSize: `${total * 100}% 100%`,
    backgroundPosition: `${total > 1 ? (index / (total - 1)) * 100 : 0}% 50%`,
  };
  const premier = tour === 0;

  return (
    <span className="relative inline-block [perspective:700px]">
      {/* Copie invisible : donne au cube la largeur et la hauteur de la lettre */}
      <span className="invisible">{lettre}</span>
      <motion.span
        className="absolute inset-0 [transform-style:preserve-3d]"
        initial={reduce ? false : { rotateX: 90, opacity: 0 }}
        animate={visible || reduce ? { rotateX: -90 * tour, opacity: 1 } : { rotateX: 90, opacity: 0 }}
        transition={
          reduce
            ? { duration: 0 }
            : premier
              ? { duration: 0.9, ease: EXPO_OUT, delay: 0.35 + index * 0.05 }
              : { duration: 0.75, ease: [0.65, 0, 0.35, 1], delay: index * 0.035 }
        }
      >
        {/* Lettre des faces dessinée en CSS (attr) : le texte de la page ne la contient qu'une fois */}
        {FACES.map((face, f) => (
          <span
            key={f}
            data-l={lettre}
            className="absolute inset-0 select-none bg-clip-text text-transparent [backface-visibility:hidden] before:content-[attr(data-l)]"
            style={{ ...couleur, transform: face }}
          />
        ))}
      </motion.span>
    </span>
  );
}

/**
 * Bande « promesse » : le slogan en très grand. « Notre objectif : » bascule mot par mot comme une face de cube ;
 * « vous surprendre. » est écrit lettre par lettre sur des cubes qui roulent jusqu'à leur place, puis refont un
 * quart de tour en vague au survol (ou au toucher). Le tout est souligné d'un trait qui se dessine.
 * Rien ne bouge si le visiteur réduit les animations ; les lecteurs d'écran lisent la phrase entière.
 */
export default function SloganSection() {
  const reduce = useReducedMotion() ?? false;
  const inView = { once: true, margin: "-20% 0px" } as const;
  const titreRef = useRef<HTMLHeadingElement>(null);
  const visible = useInView(titreRef, inView);
  const [tour, setTour] = useState(0);
  const enCours = useRef(false);

  const total = LIGNE_2.join(" ").replace(/ /g, "").length;
  // Le cube ne relance pas de vague tant que la précédente n'est pas finie
  function rouler() {
    if (reduce || !visible || enCours.current) return;
    enCours.current = true;
    setTour((t) => t + 1);
    window.setTimeout(() => (enCours.current = false), 750 + total * 35);
  }

  let rang = 0;

  return (
    <section
      id="promesse"
      aria-labelledby="promesse-titre"
      className="relative isolate flex min-h-[60vh] items-center overflow-hidden px-4 pb-6 pt-28 sm:px-8 lg:pb-8 lg:pt-36"
    >
      {/* Halo et trame */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[620px] w-[min(1100px,120vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),rgba(45,212,191,0.08)_55%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(190,255,220,0.16)_1px,transparent_1.4px)] [background-size:28px_28px] opacity-40 [mask-image:radial-gradient(55%_60%_at_50%_50%,#000,transparent)]"
      />

      {/* Éclats lumineux */}
      {SPARKS.map((sp, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="pointer-events-none absolute"
          style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
          initial={reduce ? false : { opacity: 0, scale: 0, rotate: -45 }}
          whileInView={{ opacity: 0.85, scale: 1, rotate: 0 }}
          viewport={inView}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: reduce ? 0 : sp.d }}
        >
          <Spark size={sp.s} />
        </motion.span>
      ))}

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
          ref={titreRef}
          id="promesse-titre"
          className="font-[family-name:var(--font-display)] text-[clamp(2.7rem,8vw,6.6rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
        >
          {/* La phrase entière pour les lecteurs d'écran ; l'affichage animé est décoratif */}
          <span className="sr-only">Notre objectif : vous surprendre.</span>

          {/* « Notre objectif : » : chaque mot bascule comme la face d'un cube */}
          <span aria-hidden className="block text-white/90 [perspective:900px]">
            {LIGNE_1.map((mot, i) => (
              <span key={mot}>
                <motion.span
                  className="inline-block pb-[0.08em] [transform-origin:50%_50%_-0.5em]"
                  initial={reduce ? false : { rotateX: -90, opacity: 0 }}
                  animate={visible || reduce ? { rotateX: 0, opacity: 1 } : { rotateX: -90, opacity: 0 }}
                  transition={{ duration: 0.9, ease: EXPO_OUT, delay: reduce ? 0 : i * 0.12 }}
                >
                  {mot}
                </motion.span>
                {i < LIGNE_1.length - 1 && " "}
              </span>
            ))}
          </span>

          {/* « vous surprendre. » : une lettre par cube ; au survol ou au toucher, les cubes roulent en vague */}
          <span aria-hidden className="relative mt-1 inline-block cursor-default pb-[0.1em]" onPointerEnter={rouler} onClick={rouler}>
            {LIGNE_2.map((mot, m) => (
              <span key={mot}>
                <span className="inline-block whitespace-nowrap">
                  {[...mot].map((lettre) => {
                    const index = rang++;
                    return <Cube key={index} lettre={lettre} index={index} total={total} tour={tour} visible={visible} reduce={reduce} />;
                  })}
                </span>
                {m < LIGNE_2.length - 1 && " "}
              </span>
            ))}
            <svg
              aria-hidden
              viewBox="0 0 600 40"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-[0.06em] left-[2%] h-[0.32em] w-[96%] overflow-visible"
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
                transition={{ duration: 1.1, ease: EXPO_OUT, delay: 1.3 }}
              />
            </svg>
          </span>
        </h2>
      </div>
    </section>
  );
}
