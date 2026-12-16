"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { FAQ } from "@/lib/faq";
import { TWINSCHAT_URL } from "@/lib/twinschat";

/* Numéro de page « imprimé » de chaque réponse (le sommaire est en page 2, la page d'accueil du livre en 3). */
const page = (i: number) => String(4 + i * 2).padStart(2, "0");
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * FAQ façon livre ouvert : le sommaire à gauche, la réponse à droite.
 * Rien n'est ouvert au départ ; choisir une question tourne la page de droite.
 */
export default function FaqLivre() {
  const [choix, setChoix] = useState<number | null>(null);
  const reduce = useReducedMotion() ?? false;
  const pageDroite = useRef<HTMLDivElement>(null);

  const ouvrir = (i: number | null) => {
    setChoix(i);
    // Sur téléphone et tablette, les pages sont l'une sous l'autre : on amène la réponse à l'écran
    if (i !== null && window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() =>
        pageDroite.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }),
      );
    }
  };

  const item = choix === null ? null : FAQ[choix];

  return (
    <div className="relative mx-auto max-w-[1100px]">
      {/* Tranches des pages sous le livre : l'effet « pile de feuilles » */}
      <div aria-hidden className="absolute inset-x-3 -bottom-2 top-2 rounded-[24px] border border-white/[0.05] bg-[#0a0d12]" />
      <div aria-hidden className="absolute inset-x-6 -bottom-4 top-4 rounded-[24px] border border-white/[0.04] bg-[#080a0e]" />

      <div className="relative grid overflow-hidden rounded-[24px] border border-white/10 bg-[#0c0f14] shadow-[0_50px_90px_-40px_rgba(0,0,0,0.9)] lg:grid-cols-2">
        {/* Reliure : ombre de part et d'autre du pli central */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-24 -translate-x-1/2 bg-[linear-gradient(to_right,transparent,rgba(0,0,0,0.5)_48%,rgba(255,255,255,0.06)_50%,rgba(0,0,0,0.5)_52%,transparent)] lg:block" />

        {/* ── Page de gauche : le sommaire ── */}
        <div className="relative flex flex-col p-7 sm:p-10 lg:pr-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-strong">Sommaire</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-[1.6rem] font-semibold leading-tight tracking-[-0.02em]">
            Vos questions, nos réponses
          </p>

          <ol className="mt-8 flex flex-col">
            {FAQ.map((f, i) => {
              const actif = choix === i;
              return (
                <li key={f.question}>
                  <button
                    type="button"
                    onClick={() => ouvrir(actif ? null : i)}
                    aria-expanded={actif}
                    aria-controls="faq-page"
                    className={`group relative flex min-h-14 w-full items-baseline gap-4 border-b border-white/[0.07] py-3.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${actif ? "text-white" : "text-white/70 hover:text-white"}`}
                  >
                    {/* Marque-page vert sur la question ouverte */}
                    <span
                      aria-hidden
                      className={`absolute -left-7 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-accent transition-opacity duration-300 sm:-left-10 ${actif ? "opacity-100" : "opacity-0"}`}
                    />
                    <span className={`font-mono text-[12px] tabular-nums transition-colors ${actif ? "text-accent-strong" : "text-white/35 group-hover:text-accent-strong/80"}`}>
                      {num(i)}
                    </span>
                    <span className="font-[family-name:var(--font-display)] text-[1.02rem] font-semibold leading-snug">{f.question}</span>
                    {/* Points de conduite jusqu'au numéro de page, comme dans une table des matières */}
                    <span aria-hidden className="mx-1 hidden flex-1 translate-y-[-3px] border-b border-dotted border-white/20 sm:block" />
                    <span aria-hidden className="ml-auto font-mono text-[12px] tabular-nums text-white/35 sm:ml-0">
                      {page(i)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <PiedDePage gauche="Questions fréquentes" numero="02" />
        </div>

        {/* ── Page de droite : la réponse (ou l'invitation à choisir) ── */}
        <div
          ref={pageDroite}
          id="faq-page"
          aria-live="polite"
          className="relative flex scroll-mt-24 flex-col border-t border-white/10 p-7 [perspective:1800px] sm:p-10 lg:min-h-[560px] lg:border-t-0 lg:pl-14"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={choix ?? "accueil"}
              className="flex flex-1 origin-left flex-col [backface-visibility:hidden]"
              initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: 55, x: 24 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, rotateY: 0, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -35, x: -16 }}
              transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {item && choix !== null ? (
                <>
                  <h3 className="font-[family-name:var(--font-display)] text-[1.45rem] font-semibold leading-snug tracking-[-0.015em]">
                    {item.question}
                  </h3>
                  {/* Réponse centrée dans l'espace entre la question (en haut) et les flèches */}
                  <div className="my-auto flex flex-col py-6">
                    {/* Lettrine verte : l'ouverture d'un chapitre */}
                    <p className="text-[15.5px] leading-relaxed text-muted first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-[family-name:var(--font-display)] first-letter:text-[3.4rem] first-letter:font-bold first-letter:leading-[0.8] first-letter:text-accent-strong">
                      {item.answer}
                    </p>
                    {/* La réponse parle de TwinsChat : un lien direct vers l'application */}
                    {item.answer.includes("TwinsChat") && (
                      <a
                        href={TWINSCHAT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Ouvrir TwinsChat (nouvel onglet)"
                        className="group mt-5 inline-flex min-h-11 items-center gap-2.5 self-start rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Image src="/brand/twinschat-logo.webp" alt="" width={407} height={330} className="h-auto w-7" />
                        <span className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-white">TwinsChat</span>
                        <ArrowUpRight size={16} aria-hidden className="text-white/45 transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-strong" />
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Page d'accueil du livre, avant tout choix */}
                  <div className="relative grid flex-1 place-items-center overflow-hidden rounded-2xl border border-white/[0.06] bg-[radial-gradient(circle_at_50%_45%,rgba(34,197,94,0.28),rgba(34,197,94,0.05)_45%,transparent_72%)] py-12">
                    <div className="flex flex-col items-center gap-5 px-6 text-center">
                      <Image src="/brand/twinsdev-mark-v3.webp" alt="" width={747} height={382} className="h-auto w-20 drop-shadow-[0_0_24px_rgba(34,197,94,0.45)]" />
                      <p className="max-w-[24ch] font-[family-name:var(--font-display)] text-[1.35rem] font-semibold leading-snug">
                        Une question avant de vous lancer&nbsp;?
                      </p>
                      <p className="inline-flex items-center gap-2 text-[14.5px] text-muted">
                        <BookOpen size={17} aria-hidden className="shrink-0 text-accent-strong" />
                        <span>
                          Choisissez-en une dans le sommaire<span className="lg:hidden"> ci-dessus</span>
                          <span className="hidden lg:inline"> à gauche</span>.
                        </span>
                      </p>
                    </div>
                  </div>
                </>
              )}
            </motion.article>
          </AnimatePresence>

          {/* Hors de la page animée : le focus clavier reste sur ces boutons quand la page tourne.
              Place fixe, juste au-dessus du pied de page : les flèches ne bougent pas d'une page à l'autre */}
          {choix !== null && (
            <div className="flex items-center justify-between gap-3 pt-6">
              <Feuilleter sens="precedent" disabled={choix === 0} onClick={() => ouvrir(choix - 1)} />
              <Feuilleter sens="suivant" disabled={choix === FAQ.length - 1} onClick={() => ouvrir(choix + 1)} />
            </div>
          )}
          <PiedDePage
            gauche="TwinsDev"
            numero={choix === null ? "03" : page(choix)}
            droite
            repere={choix === null ? undefined : `Question ${num(choix)} / ${num(FAQ.length - 1)}`}
          />
        </div>
      </div>
    </div>
  );
}

/** Bouton « précédente / suivante » pour feuilleter les réponses. */
function Feuilleter({ sens, disabled, onClick }: { sens: "precedent" | "suivant"; disabled: boolean; onClick: () => void }) {
  const suivant = sens === "suivant";
  return (
    <button
      type="button"
      // aria-disabled plutôt que disabled : le bouton garde le focus clavier en bout de livre
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled}
      // Juste la flèche à l'écran : le nom reste annoncé par les lecteurs d'écran et affiché au survol
      aria-label={suivant ? "Question suivante" : "Question précédente"}
      title={suivant ? "Question suivante" : "Question précédente"}
      className={`group grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/75 transition-colors duration-200 hover:border-accent/40 hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:border-white/10 aria-disabled:hover:text-white/75 ${suivant ? "ml-auto" : ""}`}
    >
      {suivant ? (
        <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
      ) : (
        <ArrowLeft size={18} aria-hidden className="transition-transform group-hover:-translate-x-0.5" />
      )}
    </button>
  );
}

/** Pied de page « imprimé » : titre courant et numéro de page ; à droite, un repère discret (« Question 01 / 05 »). */
function PiedDePage({ gauche, numero, droite = false, repere }: { gauche: string; numero: string; droite?: boolean; repere?: string }) {
  return (
    <p aria-hidden className="mt-auto flex items-center gap-3 pt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
      {repere && <span className="tabular-nums">{repere}</span>}
      <span className={`flex items-center gap-3 ${droite ? "ml-auto flex-row-reverse" : ""}`}>
        <span className="tabular-nums text-white/45">{numero}</span>
        <span className="h-px w-6 bg-white/15" />
        <span>{gauche}</span>
      </span>
    </p>
  );
}
