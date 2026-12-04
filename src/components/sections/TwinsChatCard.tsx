"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Download } from "lucide-react";
import { TWINSCHAT_FICHIERS, TWINSCHAT_URL, usePlateforme } from "@/lib/twinschat";
import { RAISED, SURFACE } from "./neumorphism";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1116]";
const BTN =
  "group/btn inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-5 font-[family-name:var(--font-display)] text-[14px] font-semibold transition-[background-color,border-color,color,translate,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:flex-none";

/**
 * TwinsChat, notre messagerie, sous le déroulé d'un projet : le logo, le nom et deux boutons, sans texte.
 * « Télécharger » donne l'appli du système du visiteur (Windows, sinon Android) ; « Ouvrir » lance
 * l'application web dans un nouvel onglet.
 */
export default function TwinsChatCard() {
  const reduce = useReducedMotion() ?? false;
  const plateforme = usePlateforme();
  const appli = TWINSCHAT_FICHIERS[plateforme === "windows" ? "windows" : "android"];

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.7, ease: EXPO_OUT }}
      className={`flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[26px] border border-white/[0.06] p-3 sm:inline-flex sm:pl-4 ${SURFACE} ${RAISED}`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl shadow-[inset_3px_3px_8px_rgba(0,0,0,0.6),inset_-3px_-3px_8px_rgba(255,255,255,0.03)]"
          style={{ background: "radial-gradient(circle at 30% 25%, rgba(74,222,128,0.2), transparent 65%), #0a0f13" }}
        >
          <Image src="/brand/twinschat.webp" alt="" width={407} height={330} className="h-auto w-7" />
        </span>
        <h3 className="font-[family-name:var(--font-display)] text-[1.15rem] font-semibold tracking-[-0.02em]">TwinsChat</h3>
      </div>

      <div className="flex w-full gap-2.5 sm:w-auto">
        <a
          href={appli.href}
          download={appli.fichier}
          className={`${BTN} cursor-pointer bg-accent text-[#03140c] shadow-[0_10px_30px_-10px_rgba(34,197,94,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-accent-strong ${FOCUS}`}
        >
          <Download size={17} aria-hidden className="transition-transform duration-200 group-hover/btn:translate-y-0.5" />
          Télécharger
          <span className="sr-only"> TwinsChat pour {appli.systeme}</span>
        </a>
        <a
          href={TWINSCHAT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${BTN} border border-white/10 bg-white/[0.03] text-accent-strong hover:border-accent/50 hover:bg-accent/[0.08] hover:text-white ${FOCUS}`}
        >
          Ouvrir
          <ArrowUpRight
            size={17}
            aria-hidden
            className="transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
          />
          <span className="sr-only"> TwinsChat dans le navigateur (nouvel onglet)</span>
        </a>
      </div>
    </motion.div>
  );
}
