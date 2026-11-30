"use client";

import type { PointerEvent, ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { Check } from "lucide-react";
import { RAISED, SURFACE } from "./neumorphism";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1116]";

const BTN_BASE =
  "group/btn inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 font-[family-name:var(--font-display)] text-[14px] font-semibold tracking-[-0.005em] transition-[background-color,border-color,color,translate,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0";

/** Bouton principal (vert plein). */
export const BTN_PRIMARY = `${BTN_BASE} cursor-pointer bg-accent text-[#03140c] shadow-[0_10px_30px_-10px_rgba(34,197,94,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-accent-strong hover:shadow-[0_14px_34px_-10px_rgba(34,197,94,0.95),inset_0_1px_0_rgba(255,255,255,0.35)] ${FOCUS}`;

/** Bouton secondaire (contour discret). */
export const BTN_SECONDARY = `${BTN_BASE} border border-white/10 bg-white/[0.03] text-accent-strong hover:border-accent/50 hover:bg-accent/[0.08] hover:text-white ${FOCUS}`;

/** Flèche « lien externe » qui glisse au survol du bouton. */
export const ARROW =
  "transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5";

/* ── Chorégraphie d'entrée : la carte monte, puis son contenu arrive ligne par ligne ── */
const cardIn: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: EXPO_OUT,
      delay: i * 0.12,
      delayChildren: i * 0.12 + 0.12,
      staggerChildren: 0.045,
    },
  }),
};
const itemIn: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EXPO_OUT } },
};
const iconIn: Variants = {
  hidden: { opacity: 0, scale: 0.6, rotate: -12 },
  show: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 260, damping: 18 },
  },
};

type Props = {
  /** Ordre d'apparition (décalage de l'animation d'entrée). */
  index: number;
  icon: ReactNode;
  /** Petite ligne en capitales au-dessus du titre. */
  eyebrow: string;
  badge: ReactNode;
  title: string;
  description: ReactNode;
  /** Points clés, chacun précédé d'une coche. */
  features: ReactNode[];
  actions: ReactNode;
};

/** Halo vert qui suit le pointeur : variables CSS posées directement, sans nouveau rendu React. */
function suivrePointeur(e: PointerEvent<HTMLElement>) {
  const zone = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - zone.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - zone.top}px`);
}

/**
 * Carte d'aide sous la FAQ (TwinsChat) : en-tête, titre, description, points clés, puis un pied séparé
 * pour les boutons. Entrée au défilement (une fois), élévation, halo et anneau lumineux au survol ;
 * rien ne bouge si le visiteur réduit les animations.
 */
export default function HelpCard({
  index,
  icon,
  eyebrow,
  badge,
  title,
  description,
  features,
  actions,
}: Props) {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.article
      custom={index}
      variants={cardIn}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      onPointerMove={suivrePointeur}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-white/[0.05] transition-[translate,border-color] duration-300 ease-out hover:border-accent/20 motion-safe:hover:-translate-y-1 ${SURFACE} ${RAISED}`}
    >
      {/* Halo au survol, et liseré lumineux en haut de la carte */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(460px circle at var(--x, 50%) var(--y, 0px), rgba(74,222,128,0.08), transparent 60%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-40 transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative flex flex-1 flex-col p-6 sm:p-8">
        {/* En-tête : icône (anneau qui tourne au survol) et badge */}
        <div className="flex items-start justify-between gap-4">
          <motion.span
            variants={iconIn}
            aria-hidden
            className="relative grid h-14 w-14 shrink-0 overflow-hidden rounded-2xl p-[1.5px]"
          >
            <span className="absolute inset-[-60%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(74,222,128,0.85)_70deg,transparent_140deg)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-safe:animate-[spin_3.5s_linear_infinite]" />
            <span className="absolute inset-0 rounded-2xl border border-white/[0.06]" />
            <span
              className="relative grid h-full w-full place-items-center rounded-[14.5px] text-accent-strong shadow-[inset_3px_3px_8px_rgba(0,0,0,0.6),inset_-3px_-3px_8px_rgba(255,255,255,0.03)]"
              style={{
                background:
                  "radial-gradient(circle at 30% 25%, rgba(74,222,128,0.2), transparent 65%), #0a0f13",
              }}
            >
              {icon}
            </span>
          </motion.span>
          <motion.span
            variants={itemIn}
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11.5px] font-medium tracking-[0.01em] text-white/70"
          >
            {badge}
          </motion.span>
        </div>

        {/* Texte à gauche, points clés à droite dès que la carte est assez large */}
        <div className="mt-7 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12">
          <div>
            <motion.p
              variants={itemIn}
              className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-strong/85"
            >
              {eyebrow}
            </motion.p>
            <motion.h4
              variants={itemIn}
              className="mt-2 font-[family-name:var(--font-display)] text-[1.45rem] font-semibold leading-[1.2] tracking-[-0.02em] text-balance sm:text-[1.6rem]"
            >
              {title}
            </motion.h4>
            <motion.p
              variants={itemIn}
              className="mt-3 max-w-[44ch] text-[15px] leading-[1.65] text-muted"
            >
              {description}
            </motion.p>
          </div>

          <ul className="mt-6 flex flex-col gap-2.5 md:mt-0 md:rounded-2xl md:border md:border-white/[0.06] md:bg-white/[0.02] md:p-5">
            {features.map((feature, i) => (
              <motion.li
                key={i}
                variants={itemIn}
                className="flex items-center gap-3 text-[14px] text-white/80"
              >
                <span
                  aria-hidden
                  className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/15 text-accent-strong ring-1 ring-accent/25"
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                {feature}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* Pied : les boutons, séparés du contenu */}
      <motion.div
        variants={itemIn}
        className="relative border-t border-white/[0.06] bg-black/[0.12] px-6 py-5 sm:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {actions}
        </div>
      </motion.div>
    </motion.article>
  );
}

/** En-tête du bloc d'aide, au-dessus de la carte TwinsChat. */
export function HelpHeading() {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.8, ease: EXPO_OUT }}
      className="mb-8 mt-20 flex flex-col gap-3 sm:mb-10"
    >
      <p className="flex items-center gap-3 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-strong/85">
        <span
          aria-hidden
          className="h-px w-8 bg-gradient-to-r from-accent to-transparent"
        />
        Une autre question ?
      </p>
      <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-[1.15] tracking-[-0.025em]">
        Échangeons <span className="text-glow">directement</span>
      </h3>
    </motion.div>
  );
}
