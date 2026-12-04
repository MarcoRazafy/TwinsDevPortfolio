"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { SECTIONS } from "@/lib/site";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f1a]";
/** Une section devient « en cours » quand son haut passe ce point de l'écran (35 % de la hauteur). */
const LIGNE_DE_LECTURE = 0.35;

type SectionId = (typeof SECTIONS)[number]["id"];
const LIENS = SECTIONS.filter((s) => s.id !== "contact");

/**
 * Suit la section affichée à l'écran. Les sections masquées (téléphone éteint) sont ignorées ;
 * en bas de page, c'est la dernière section qui est en cours.
 */
function useSectionEnCours(): SectionId | null {
  const [enCours, setEnCours] = useState<SectionId | null>(null);
  useEffect(() => {
    let frame = 0;
    const mesurer = () => {
      frame = 0;
      let trouvee: SectionId | null = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (!el || el.offsetParent === null) continue;
        if (el.getBoundingClientRect().top <= window.innerHeight * LIGNE_DE_LECTURE) trouvee = id;
      }
      const enBas = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (enBas && trouvee) trouvee = SECTIONS[SECTIONS.length - 1].id;
      setEnCours(trouvee);
    };
    const planifier = () => {
      if (!frame) frame = requestAnimationFrame(mesurer);
    };
    mesurer();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
    };
  }, []);
  return enCours;
}

/**
 * Menu flottant en haut de page (apparaît avec le reste du site, une fois le téléphone allumé).
 * Liste de liens dans un repère <nav> ; la section en cours porte aria-current="location" et un fond qui glisse
 * d'un lien à l'autre ; « Contact » est l'action principale, en vert. Une fine barre indique la progression
 * de lecture. Rien ne bouge si le visiteur réduit les animations.
 */
export default function SiteNav() {
  const reduce = useReducedMotion() ?? false;
  const enCours = useSectionEnCours();
  const [defile, setDefile] = useState(false);
  const listeRef = useRef<HTMLUListElement>(null);

  const { scrollYProgress } = useScroll();
  const progression = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.4 });

  // Après quelques pixels de défilement, la barre se densifie (fond plus opaque, ombre plus marquée)
  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 24);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  // Sur mobile, si la liste déborde, le lien en cours reste visible (défilement horizontal de la liste seule)
  useEffect(() => {
    const liste = listeRef.current;
    const lien = enCours ? liste?.querySelector<HTMLElement>(`[data-section="${enCours}"]`) : null;
    if (!liste || !lien || liste.scrollWidth <= liste.clientWidth) return;
    const cible = lien.offsetLeft - (liste.clientWidth - lien.offsetWidth) / 2;
    liste.scrollTo({ left: cible, behavior: reduce ? "auto" : "smooth" });
  }, [enCours, reduce]);

  const contactEnCours = enCours === "contact";

  return (
    <motion.nav
      aria-label="Sections du site"
      initial={reduce ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1.2, ease: EXPO_OUT }}
      className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-2 sm:top-4 sm:px-4"
    >
      <div
        className={`pointer-events-auto relative flex max-w-full items-center gap-1 overflow-hidden rounded-full border p-1 pl-1.5 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 sm:gap-1.5 sm:p-1.5 sm:pl-2.5 ${
          defile
            ? "border-white/[0.12] bg-[#070b13]/90 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(74,222,128,0.05)]"
            : "border-white/10 bg-[#0a0f1a]/75 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.9)]"
        }`}
      >
        <a
          href="#accueil"
          aria-label="TwinsDev, haut de page"
          className={`group/logo flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 hover:bg-white/[0.06] ${FOCUS}`}
        >
          <Image
            src="/brand/twinsdev-mark-v3.webp"
            alt=""
            width={747}
            height={382}
            className="h-auto w-5 transition-transform duration-300 ease-out group-hover/logo:scale-110 sm:w-6"
          />
        </a>

        <span aria-hidden className="h-5 w-px shrink-0 bg-white/10" />

        <ul ref={listeRef} className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] max-[379px]:[mask-image:linear-gradient(to_right,transparent,#000_14px,#000_calc(100%-14px),transparent)] sm:gap-1">
          {LIENS.map((s) => {
            const actif = enCours === s.id;
            return (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  data-section={s.id}
                  aria-current={actif ? "location" : undefined}
                  className={`relative isolate flex h-9 items-center rounded-full px-2 text-[12.5px] font-medium min-[400px]:px-2.5 min-[400px]:text-[13px] transition-colors duration-200 sm:px-3.5 sm:text-[13.5px] ${FOCUS} ${
                    actif ? "text-white" : "text-white/65 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {/* Repère de la section en cours : glisse d'un lien à l'autre (forme, pas seulement couleur) */}
                  {actif && (
                    <motion.span
                      layoutId="nav-repere"
                      aria-hidden
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                      className="absolute inset-0 -z-10 rounded-full border border-white/[0.1] bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    >
                      <span className="absolute -bottom-px left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_10px_rgba(74,222,128,0.9)]" />
                    </motion.span>
                  )}
                  {s.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Action principale : on écrit à TwinsDev */}
        <a
          href="#contact"
          data-section="contact"
          aria-current={contactEnCours ? "location" : undefined}
          className={`group/cta relative ml-0.5 flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 font-[family-name:var(--font-display)] text-[12.5px] min-[400px]:px-3.5 min-[400px]:text-[13px] font-semibold text-[#03140c] shadow-[0_8px_22px_-10px_rgba(34,197,94,0.9),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[background-color,box-shadow] duration-200 hover:bg-accent-strong sm:px-4 sm:text-[13.5px] ${FOCUS} ${
            contactEnCours ? "ring-2 ring-accent/40 ring-offset-2 ring-offset-[#0a0f1a]" : ""
          }`}
        >
          Contact
          <span aria-hidden className="hidden transition-transform duration-200 group-hover/cta:translate-x-0.5 sm:inline">
            →
          </span>
        </a>

        {/* Progression de lecture de la page, au ras du bas de la barre */}
        <motion.span
          aria-hidden
          style={{ scaleX: reduce ? scrollYProgress : progression }}
          className="pointer-events-none absolute inset-x-5 bottom-0 h-px origin-left bg-gradient-to-r from-accent/0 via-accent/70 to-teal-300/70"
        />
      </div>
    </motion.nav>
  );
}
