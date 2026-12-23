"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight } from "lucide-react";
import { STEPS } from "@/lib/services";

/* Une photo par étape, dans l'ordre de STEPS (Échange, Analyse et plan, Exécution, Reporting, Livraison) */
const PHOTOS = ["echange", "analyse", "execution", "reporting", "livraison"];
/* Légende de la carte photo, pour chaque étape */
const LEGENDES = [
  "On écoute votre projet",
  "Plan, délais et devis",
  "On construit, étape par étape",
  "Vous suivez l'avancement",
  "Mise en ligne et accès",
];
/** Téléphone et tablette : passage automatique à l'étape suivante ; un clic choisit l'étape et relance le compte. */
const DUREE = 5000;
/** Grand écran : hauteur de défilement (en hauteur d'écran) consacrée à chaque étape pendant que la section reste épinglée. */
const PAR_ETAPE = 0.6;
const ECRAN_EPINGLE = "(min-width: 1024px) and (min-height: 640px)";
const suivreEcran = (cb: () => void) => {
  const m = window.matchMedia(ECRAN_EPINGLE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/**
 * Déroulé d'un projet : frise verticale numérotée à gauche, photo de l'étape choisie à droite.
 * Grand écran : la section reste épinglée sous la barre de navigation et le défilement fait avancer les étapes
 * une à une ; après la dernière, la page reprend. Un clic sur une étape défile jusqu'à elle.
 * Téléphone et tablette : un clic choisit l'étape ; sinon elles défilent seules toutes les 5 s
 * (seulement quand la frise est à l'écran, et jamais si le visiteur réduit les animations).
 */
export default function ProjectSteps({ reduce, entete }: { reduce: boolean; entete?: ReactNode }) {
  const [actif, setActif] = useState(0);
  const piste = useRef<HTMLDivElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const visible = useInView(zone, { amount: 0.4 });
  const epingle = useSyncExternalStore(
    suivreEcran,
    () => window.matchMedia(ECRAN_EPINGLE).matches,
    () => false,
  );
  const { scrollYProgress } = useScroll({ target: piste, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (epingle) setActif(Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length))));
  });

  useEffect(() => {
    if (epingle || reduce || !visible) return;
    const t = setTimeout(() => setActif((i) => (i + 1) % STEPS.length), DUREE);
    return () => clearTimeout(t);
  }, [actif, epingle, reduce, visible]);

  /** Grand écran : défile jusqu'au milieu du passage de l'étape ; ailleurs : la choisit directement. */
  const choisir = (i: number) => {
    const el = piste.current;
    if (!epingle || !el) return setActif(i);
    const course = el.offsetHeight - window.innerHeight;
    const haut = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: haut + course * ((i + 0.5) / STEPS.length), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div
      ref={piste}
      style={
        epingle
          ? {
              height: `calc(100vh + ${(STEPS.length - 1) * PAR_ETAPE * 100}vh)`,
            }
          : undefined
      }
    >
      <div className={epingle ? "sticky top-[72px] flex h-[calc(100vh-72px)] flex-col justify-center" : ""}>
        {entete}
        <div ref={zone} className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
          {/* ── Frise : numéros reliés par une ligne verticale ── */}
          <ol className="relative flex flex-col gap-2">
            {/* Ligne de la frise, derrière les numéros */}
            <span
              aria-hidden
              className="absolute bottom-6 left-[21px] top-6 w-[2px] rounded-full bg-gradient-to-b from-accent via-teal-400/70 to-accent/30"
            />
            {STEPS.map((step, i) => {
              const on = actif === i;
              return (
                <li key={step.title} className="relative">
                  <button
                    type="button"
                    onClick={() => choisir(i)}
                    aria-pressed={on}
                    aria-controls="etape-photo"
                    className={`group flex w-full items-start gap-5 rounded-2xl p-2 pr-4 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      on ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`relative z-10 grid h-[30px] w-[30px] shrink-0 translate-x-[6px] place-items-center rounded-full font-[family-name:var(--font-display)] text-[13px] font-bold transition-[background-color,color,box-shadow] duration-300 ${
                        on
                          ? "bg-gradient-to-br from-accent to-teal-400 text-[#03140c] shadow-[0_0_18px_rgba(34,197,94,0.6)]"
                          : "bg-[#0d1a14] text-accent-strong ring-1 ring-accent/40"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span
                        className={`block font-[family-name:var(--font-display)] text-[1rem] font-semibold uppercase tracking-[0.04em] transition-colors ${on ? "text-white" : "text-white/80"}`}
                      >
                        {step.title}
                      </span>
                      <span
                        className={`mt-1 block text-[14.5px] leading-relaxed transition-colors ${on ? "text-white/75" : "text-muted"}`}
                      >
                        {step.text}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* ── Carte photo de l'étape choisie ── */}
          <div
            id="etape-photo"
            aria-live="polite"
            className="rounded-[28px] border border-white/10 bg-white/[0.03] p-4 sm:p-5"
          >
            <div className="relative aspect-[3/2] overflow-hidden rounded-[20px] bg-[#0a0d12]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={actif}
                  className="absolute inset-0"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduce ? 0.2 : 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Image
                    src={`/etapes/${PHOTOS[actif]}.webp`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              {/* Voile vert en bas de photo, aux couleurs de TwinsDev */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03140c]/70 via-transparent to-transparent"
              />
              <span className="absolute bottom-3 left-4 font-mono text-[11px] uppercase tracking-[0.16em] text-white/80">
                Étape {i2(actif)} / {i2(STEPS.length - 1)}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-[family-name:var(--font-display)] text-[1.5rem] font-semibold leading-tight tracking-[-0.015em] sm:text-[1.75rem]">
                {LEGENDES[actif]}
              </p>
              <a
                href="#contact"
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent to-teal-400 px-5 font-[family-name:var(--font-display)] text-[15px] font-bold text-[#03140c] shadow-[0_12px_28px_-12px_rgba(34,197,94,0.9)] transition-[filter] duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Nous contacter
                <ArrowRight
                  size={18}
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const i2 = (i: number) => String(i + 1).padStart(2, "0");
