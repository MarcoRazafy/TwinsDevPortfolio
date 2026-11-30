"use client";

import type { PointerEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { INSET, RAISED, SURFACE } from "./neumorphism";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1116]";

/** Bouton principal (vert plein). */
export const BTN_PRIMARY = `group/btn inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-5 text-[14.5px] font-semibold text-[#03140c] shadow-[0_10px_30px_-10px_rgba(34,197,94,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[background-color,translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-accent-strong hover:shadow-[0_14px_34px_-10px_rgba(34,197,94,0.95),inset_0_1px_0_rgba(255,255,255,0.35)] active:translate-y-0 cursor-pointer ${FOCUS}`;

/** Bouton secondaire (contour discret). */
export const BTN_SECONDARY = `group/btn inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 text-[14.5px] font-semibold text-accent-strong transition-[color,border-color,background-color,translate] duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/[0.08] hover:text-white active:translate-y-0 ${FOCUS}`;

/** Flèche « lien externe » qui glisse au survol du bouton. */
export const ARROW = "transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5";

type Props = {
  /** Ordre d'apparition (décalage de l'animation d'entrée). */
  index: number;
  icon: ReactNode;
  badge: ReactNode;
  title: string;
  description: ReactNode;
  actions: ReactNode;
  note?: ReactNode;
};

/** Halo vert qui suit le pointeur : variables CSS posées directement, sans nouveau rendu React. */
function suivrePointeur(e: PointerEvent<HTMLElement>) {
  const zone = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - zone.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - zone.top}px`);
}

/**
 * Carte d'aide sous la FAQ (assistant, TwinsChat) : même structure pour toutes, boutons alignés en bas.
 * Entrée au défilement (une fois), légère élévation et halo au survol ; rien ne bouge si le visiteur réduit les animations.
 */
export default function HelpCard({ index, icon, badge, title, description, actions, note }: Props) {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.8, ease: EXPO_OUT, delay: index * 0.12 }}
      onPointerMove={suivrePointeur}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] p-6 transition-[translate] duration-300 ease-out motion-safe:hover:-translate-y-1 sm:p-7 ${SURFACE} ${RAISED}`}
    >
      {/* Halo au survol, et liseré lumineux en haut de la carte */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(420px circle at var(--x, 50%) var(--y, 0px), rgba(74,222,128,0.09), transparent 60%)" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent opacity-50 transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative flex items-start justify-between gap-4">
        <span
          aria-hidden
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-accent-strong transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.04] ${INSET}`}
          style={{ background: "radial-gradient(circle at 30% 25%, rgba(74,222,128,0.2), transparent 65%), #0a0f13" }}
        >
          {icon}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-white/70">
          {badge}
        </span>
      </div>

      <h3 className="relative mt-6 font-[family-name:var(--font-display)] text-[1.3rem] font-semibold tracking-[-0.01em]">{title}</h3>
      <p className="relative mt-2 max-w-[42ch] text-[14.5px] leading-relaxed text-muted">{description}</p>

      <div className="relative mt-auto pt-7">
        {/* Sur mobile, boutons empilés en pleine largeur ; côte à côte dès que la place le permet */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{actions}</div>
        {note && <div className="mt-3 text-[12.5px] text-white/50">{note}</div>}
      </div>
    </motion.article>
  );
}

/** Point vert « en ligne », avec une onde lente (figée si les animations sont réduites). */
export function LiveDot() {
  return (
    <span aria-hidden className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_rgba(74,222,128,0.9)]" />
    </span>
  );
}
