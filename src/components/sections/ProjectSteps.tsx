"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, type Variants } from "motion/react";
import { ClipboardList, Code2, MessagesSquare, Presentation, Rocket, type LucideIcon } from "lucide-react";
import { STEPS } from "@/lib/services";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const EXPO_IN = [0.7, 0, 0.84, 0] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/* Temps du film (ms) : avant un titre, avant sa description, pause sur l'ensemble, effacement */
const AVANT_TITRE = 850;
const AVANT_TEXTE = 550;
const PAUSE_FINALE = 10000;
const EFFACEMENT = 1100;

/* Apparition « cinéma » : montée, flou qui se dissipe ; disparition en cascade, plus rapide */
const titreAnim: Variants = {
  cache: (i: number) => ({
    opacity: 0,
    y: -10,
    filter: "blur(6px)",
    transition: { duration: 0.55, ease: EXPO_IN, delay: i * 0.06 },
  }),
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EXPO_OUT } },
};
const texteAnim: Variants = {
  cache: (i: number) => ({
    opacity: 0,
    y: -6,
    filter: "blur(4px)",
    transition: { duration: 0.5, ease: EXPO_IN, delay: i * 0.06 },
  }),
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.75, ease: EXPO_OUT } },
};
/* Une icône par étape : échange, analyse et plan, exécution, reporting, livraison */
const ICONES: LucideIcon[] = [MessagesSquare, ClipboardList, Code2, Presentation, Rocket];

/* Grand numéro : le contour apparaît, puis le vert monte de bas en haut (masque qui se lève) */
const contourAnim: Variants = {
  cache: (i: number) => ({ opacity: 0, y: 10, transition: { duration: 0.45, ease: EXPO_IN, delay: i * 0.06 } }),
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EXPO_OUT } },
};
const remplissageAnim: Variants = {
  cache: (i: number) => ({ clipPath: "inset(100% 0% 0% 0%)", y: 10, transition: { duration: 0.45, ease: EXPO_IN, delay: i * 0.06 } }),
  visible: { clipPath: "inset(0% 0% 0% 0%)", y: 0, transition: { duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.15 } },
};
/* Icône : arrive avec un ressort, légèrement tournée */
const iconeAnim: Variants = {
  cache: (i: number) => ({ opacity: 0, scale: 0.6, rotate: -12, transition: { duration: 0.35, ease: EXPO_IN, delay: i * 0.06 } }),
  visible: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 320, damping: 18, delay: 0.3 } },
};

/* Position de départ des éléments : un peu plus bas, flous */
const DEPART = { opacity: 0, y: 16, filter: "blur(8px)" };

/**
 * La flèche translucide qui traverse tout le déroulé, aux couleurs TwinsDev. Elle se remplit de lumière au
 * fil des étapes (progression de 0 à 1) et un reflet la parcourt en continu.
 * Horizontale sur grand écran, verticale (vers le bas) quand les étapes s'empilent.
 */
function Fleche({ progression, vertical, anime }: { progression: number; vertical: boolean; anime: boolean }) {
  const id = vertical ? "fleche-v" : "fleche-h";
  // Corps de la flèche puis sa pointe, dans un repère de 1000 × 300 (ou 300 × 1000 à la verticale)
  const forme = vertical
    ? "M20 0H280V950H300L150 1000L0 950H20Z"
    : "M0 36H830V0L1000 150L830 300V264H0Z";
  const [L, H] = vertical ? [300, 1000] : [1000, 300];

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${L} ${H}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={`${id}-fond`} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
          <stop offset="0" stopColor="#22c55e" stopOpacity="0.05" />
          <stop offset="0.6" stopColor="#22c55e" stopOpacity="0.1" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${id}-plein`} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
          <stop offset="0" stopColor="#22c55e" stopOpacity="0.04" />
          <stop offset="0.82" stopColor="#4ade80" stopOpacity="0.2" />
          <stop offset="1" stopColor="#4ade80" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-reflet`} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
          <stop offset="0" stopColor="#bbf7d0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#bbf7d0" stopOpacity="0.16" />
          <stop offset="1" stopColor="#bbf7d0" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-forme`}>
          <path d={forme} />
        </clipPath>
        <filter id={`${id}-lueur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* Lueur verte derrière la flèche */}
      <path d={forme} fill="#22c55e" opacity="0.07" filter={`url(#${id}-lueur)`} />

      <g clipPath={`url(#${id}-forme)`}>
        <rect width={L} height={H} fill={`url(#${id}-fond)`} />
        {/* Remplissage qui suit les étapes */}
        <motion.rect
          x="0"
          y="0"
          fill={`url(#${id}-plein)`}
          initial={false}
          animate={vertical ? { width: L, height: H * progression } : { width: L * progression, height: H }}
          transition={{ duration: progression === 0 ? 0.9 : 1.1, ease: EXPO_OUT }}
        />
        {/* Reflet qui parcourt la flèche */}
        {anime && (
          <motion.rect
            fill={`url(#${id}-reflet)`}
            {...(vertical
              ? { x: 0, width: L, height: 260, initial: { y: -260 }, animate: { y: H } }
              : { y: 0, height: H, width: 260, initial: { x: -260 }, animate: { x: L } })}
            transition={{ duration: 4.5, ease: [0.45, 0, 0.55, 1], repeat: Infinity, repeatDelay: 1.2 }}
          />
        )}
      </g>

      {/* Contour fin */}
      <path d={forme} fill="none" stroke="#4ade80" strokeOpacity="0.28" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Déroulé d'un projet joué comme un film, en boucle : au départ rien ne s'affiche ; puis « Échange » apparaît,
 * sa description, « Analyse et plan », sa description… jusqu'à « Livraison ». Après une pause, tout s'efface
 * en cascade et le film recommence. Il ne tourne que lorsque la partie est à l'écran.
 * Si le visiteur réduit les animations, tout est affiché d'emblée, sans boucle.
 */
export default function ProjectSteps({ reduce }: { reduce: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  const aLEcran = useInView(zone, { amount: 0.3 });
  const total = STEPS.length * 2; // un titre et une description par étape
  // Nombre d'éléments affichés (0 à total) et phase d'effacement
  const [affiches, setAffiches] = useState(0);
  const [efface, setEfface] = useState(false);

  useEffect(() => {
    if (reduce) return;
    let minuteur: ReturnType<typeof setTimeout>;
    if (!aLEcran) {
      // Hors de l'écran : on rembobine, pour repartir du début au retour
      minuteur = setTimeout(() => {
        setAffiches(0);
        setEfface(false);
      }, 0);
    } else if (efface) {
      minuteur = setTimeout(() => {
        setEfface(false);
        setAffiches(0);
      }, EFFACEMENT);
    } else if (affiches < total) {
      minuteur = setTimeout(() => setAffiches((n) => n + 1), affiches % 2 === 0 ? AVANT_TITRE : AVANT_TEXTE);
    } else {
      minuteur = setTimeout(() => setEfface(true), PAUSE_FINALE);
    }
    return () => clearTimeout(minuteur);
  }, [affiches, efface, aLEcran, reduce, total]);

  const vu = (rang: number) => reduce || (!efface && affiches > rang);
  const progression = reduce ? 1 : efface ? 0 : affiches / total;
  const enCours = Math.floor((affiches - 1) / 2); // étape dont on vient d'afficher le titre

  return (
    <div ref={zone} className="relative isolate">
      {/* La flèche couvre tout le déroulé */}
      <div className="absolute -inset-x-2 -inset-y-6 -z-10 hidden lg:block">
        <Fleche progression={progression} vertical={false} anime={!reduce} />
      </div>
      <div className="absolute -inset-x-4 -inset-y-4 -z-10 lg:hidden">
        <Fleche progression={progression} vertical anime={!reduce} />
      </div>

      <ol className="grid gap-8 px-5 pb-28 pt-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6 lg:py-14 lg:pl-8 lg:pr-24">
        {STEPS.map((step, i) => {
          const titreVu = vu(i * 2);
          const texteVu = vu(i * 2 + 1);
          return (
            <li key={step.title} className="relative flex flex-col gap-3">
              {/* En-tête : grand numéro qui se remplit de vert comme un liquide, et l'icône de l'étape */}
              <div aria-hidden className="flex h-[64px] items-center gap-3">
                <span className="relative">
                <motion.span
                  className="block font-[family-name:var(--font-display)] text-[64px] font-bold leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_rgba(74,222,128,0.45)]"
                  custom={i}
                  initial={reduce ? false : "cache"}
                  animate={titreVu ? "visible" : "cache"}
                  variants={contourAnim}
                >
                  {pad(i + 1)}
                </motion.span>
                <motion.span
                  className="absolute left-0 top-0 bg-gradient-to-b from-[#bbf7d0] via-[#4ade80] to-[#0f766e] bg-clip-text font-[family-name:var(--font-display)] text-[64px] font-bold leading-none tracking-[-0.05em] text-transparent"
                  custom={i}
                  initial={reduce ? false : "cache"}
                  animate={titreVu ? "visible" : "cache"}
                  variants={remplissageAnim}
                >
                  {pad(i + 1)}
                </motion.span>
                </span>
                <motion.span
                  className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-[#08120f]/80 text-accent-strong shadow-[0_10px_26px_-12px_rgba(34,197,94,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm"
                  custom={i}
                  initial={reduce ? false : "cache"}
                  animate={titreVu ? "visible" : "cache"}
                  variants={iconeAnim}
                >
                  {(() => {
                    const Icone = ICONES[i];
                    return <Icone size={20} strokeWidth={2} />;
                  })()}
                  {/* L'étape en cours émet une onde */}
                  {!reduce && titreVu && i === enCours && affiches < total && (
                    <span className="absolute inset-0 animate-ping rounded-2xl border border-accent/40 [animation-duration:1.6s]" />
                  )}
                </motion.span>
              </div>

              <motion.h3
                className="font-[family-name:var(--font-display)] text-[1.08rem] font-semibold"
                custom={i}
                initial={reduce ? false : DEPART}
                animate={titreVu ? "visible" : "cache"}
                variants={titreAnim}
              >
                {step.title}
              </motion.h3>
              <motion.p
                className="text-[14.5px] leading-relaxed text-muted"
                custom={i}
                initial={reduce ? false : DEPART}
                animate={texteVu ? "visible" : "cache"}
                variants={texteAnim}
              >
                {step.text}
              </motion.p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
