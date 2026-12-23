"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Power } from "lucide-react";

type Props = {
  label?: string;
  onComplete: () => void;
};

/**
 * Bouton d'allumage : un simple appui (doigt, souris, Entrée ou Espace) allume le téléphone.
 * Un halo pulse autour tant que personne n'a appuyé ; à l'appui, le bouton passe au vert puis l'écran s'allume.
 */
export default function SlideToPowerOn({ label = "Allumer le téléphone", onComplete }: Props) {
  const [allume, setAllume] = useState(false);
  const reduce = useReducedMotion() ?? false;

  const allumer = () => {
    if (allume) return;
    setAllume(true);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(12);
    setTimeout(onComplete, reduce ? 0 : 420);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <motion.button
        type="button"
        aria-label={label}
        aria-disabled={allume || undefined}
        onClick={allumer}
        whileTap={allume ? undefined : { scale: 0.92 }}
        animate={allume ? { backgroundColor: "#22c55e", color: "#052e16", scale: reduce ? 1 : 1.08 } : { backgroundColor: "#ffffff", color: "#06080f", scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        style={{ WebkitTapHighlightColor: "transparent" }}
        className="relative flex h-20 w-20 items-center justify-center rounded-full shadow-[0_8px_28px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-black"
      >
        {/* Halo qui pulse : « appuyez ici » */}
        {!allume && <span aria-hidden className="knob-halo pointer-events-none absolute inset-0 rounded-full border-2 border-white/60" />}
        {/* Lueur verte à l'allumage */}
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-accent blur-xl"
          initial={false}
          animate={{ opacity: allume ? 0.9 : 0 }}
        />
        <Power size={32} strokeWidth={2.5} aria-hidden className="relative" />
      </motion.button>

      {/* Consigne visible (le bouton porte déjà son nom pour les lecteurs d'écran) */}
      <motion.p
        aria-hidden
        className="flex flex-col items-center text-center leading-tight"
        animate={{ opacity: allume ? 0 : 1 }}
      >
        <span className="text-shimmer text-[15px] font-semibold tracking-tight">Appuyez</span>
        <span className="mt-1 text-[12px] text-white/40">pour allumer</span>
      </motion.p>
    </div>
  );
}
