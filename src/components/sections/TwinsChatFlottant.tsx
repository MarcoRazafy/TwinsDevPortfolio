"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Download } from "lucide-react";
import { TWINSCHAT_FICHIERS, TWINSCHAT_URL } from "@/lib/twinschat";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RAISED, SURFACE } from "./neumorphism";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
const BTN =
  "group/btn inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 font-[family-name:var(--font-display)] text-[13.5px] font-semibold transition-[background-color,border-color,color,box-shadow] duration-200 sm:h-11 sm:px-5 sm:text-[14px]";
/** La barre se déploie au survol (souris), au clavier, ou après un toucher sur le logo (téléphone). */
const DEPLOIE =
  "group-hover/tc:grid-cols-[1fr] group-has-[:focus-visible]/tc:grid-cols-[1fr] group-data-[ouvert=true]/tc:grid-cols-[1fr]";
const VISIBLE =
  "group-hover/tc:opacity-100 group-has-[:focus-visible]/tc:opacity-100 group-data-[ouvert=true]/tc:opacity-100";

/** Écran sans survol (téléphone, tablette) : là seulement, un toucher sur le logo déploie la barre. */
const sansSurvol = () => window.matchMedia("(hover: none)").matches;

/**
 * TwinsChat, notre messagerie, en bulle fixe en bas à droite : seulement le logo. Au survol, la bulle se
 * déploie vers la gauche : le nom, « Télécharger » (l'appli du système du visiteur : Windows, sinon Android)
 * et « Ouvrir » (l'application web, dans un nouvel onglet).
 */
export default function TwinsChatFlottant() {
  const reduce = useReducedMotion() ?? false;
  const plateforme = usePlateforme();
  const appli = TWINSCHAT_FICHIERS[plateforme === "windows" ? "windows" : "android"];
  const [ouvert, setOuvert] = useState(false);
  const bulle = useRef<HTMLDivElement>(null);

  // Déployée au toucher : un toucher ailleurs sur la page la referme
  useEffect(() => {
    if (!ouvert) return;
    const ailleurs = (e: PointerEvent) => {
      if (!bulle.current?.contains(e.target as Node)) setOuvert(false);
    };
    document.addEventListener("pointerdown", ailleurs);
    return () => document.removeEventListener("pointerdown", ailleurs);
  }, [ouvert]);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: EXPO_OUT, delay: 0.8 }}
      className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6"
    >
      <div
        ref={bulle}
        data-ouvert={ouvert}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOuvert(false);
            (document.activeElement as HTMLElement | null)?.blur();
          }
        }}
        className={`group/tc flex items-center rounded-full border border-white/[0.08] p-1.5 sm:p-2 ${SURFACE} ${RAISED}`}
      >
        {/* Logo : toujours visible */}
        <button
          type="button"
          aria-label="TwinsChat, notre messagerie"
          aria-expanded={ouvert}
          onClick={() => sansSurvol() && setOuvert((o) => !o)}
          className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full shadow-[inset_3px_3px_8px_rgba(0,0,0,0.6),inset_-3px_-3px_8px_rgba(255,255,255,0.03)] [@media(hover:hover)]:cursor-default ${FOCUS}`}
          style={{ background: "radial-gradient(circle at 30% 25%, rgba(74,222,128,0.22), transparent 65%), #0a0f13" }}
        >
          <Image src="/brand/twinschat-logo.webp" alt="" width={407} height={330} className="h-auto w-7" />
          {/* Pastille « en ligne » */}
          <span aria-hidden className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0f151b] bg-accent" />
        </button>

        {/* Le reste se déploie : la colonne passe de 0 à sa largeur naturelle */}
        <div
          className={`grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${DEPLOIE}`}
        >
          <div className="min-w-0 overflow-hidden">
            <div
              className={`flex items-center gap-2 whitespace-nowrap pl-3 opacity-0 transition-opacity duration-300 motion-reduce:transition-none sm:gap-2.5 sm:pl-4 ${VISIBLE}`}
            >
              <span className="mr-1 hidden font-[family-name:var(--font-display)] text-[1.05rem] font-semibold tracking-[-0.02em] sm:inline">
                TwinsChat
              </span>
              <a
                href={appli.href}
                download={appli.fichier}
                className={`${BTN} cursor-pointer bg-accent text-[#03140c] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-accent-strong ${FOCUS} focus-visible:ring-white`}
              >
                <Download size={16} aria-hidden className="transition-transform duration-200 group-hover/btn:translate-y-0.5" />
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
                  size={16}
                  aria-hidden
                  className="transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                />
                <span className="sr-only"> TwinsChat dans le navigateur (nouvel onglet)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
