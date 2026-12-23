"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { SECTIONS } from "@/lib/site";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f1a]";
/** Une section devient « en cours » quand son haut passe ce point de l'écran (35 % de la hauteur). */
const LIGNE_DE_LECTURE = 0.35;

type SectionId = (typeof SECTIONS)[number]["id"];
/** Toutes les sections, dans l'ordre de la page (Contact compris). */
const LIENS = SECTIONS;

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
 * Barre de navigation pleine largeur en haut de page (apparaît une fois le téléphone allumé) :
 * logo et nom à gauche, liens au centre (la section en cours est soulignée, aria-current="location"),
 * action principale à droite. Transparente en haut de page, elle se densifie au défilement.
 */
export default function SiteNav() {
  const reduce = useReducedMotion() ?? false;
  const enCours = useSectionEnCours();
  const [defile, setDefile] = useState(false);
  const [menu, setMenu] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const boutonRef = useRef<HTMLButtonElement>(null);

  const { scrollYProgress } = useScroll();
  const progression = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.4 });

  // Après quelques pixels de défilement, la barre se densifie (fond plus opaque, ombre plus marquée)
  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 24);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  // Menu téléphone : se referme avec Échap (le focus revient au bouton), d'un toucher hors de la barre,
  // ou quand l'écran devient assez large pour afficher les liens
  useEffect(() => {
    if (!menu) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      boutonRef.current?.focus();
    };
    const surToucher = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const large = window.matchMedia("(min-width: 1024px)");
    const surLarge = () => large.matches && setMenu(false);
    document.addEventListener("keydown", surTouche);
    document.addEventListener("pointerdown", surToucher);
    large.addEventListener("change", surLarge);
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.removeEventListener("pointerdown", surToucher);
      large.removeEventListener("change", surLarge);
    };
  }, [menu]);


  return (
    <motion.nav
      ref={navRef}
      aria-label="Sections du site"
      initial={reduce ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1.2, ease: EXPO_OUT }}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        defile
          ? "bg-[#070b13]/85 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl"
          : "bg-gradient-to-b from-[#05070c]/80 to-transparent"
      }`}
    >
      {/* Barre pleine largeur : logo à gauche, liens au centre, action à droite */}
      <div className="relative mx-auto flex h-16 w-full max-w-[1180px] items-center gap-1.5 px-3 sm:h-[72px] sm:gap-3 sm:px-6">
        <a
          href="#accueil"
          aria-label="TwinsDev, haut de page"
          className={`group/logo flex h-11 shrink-0 items-center gap-2.5 rounded-lg ${FOCUS}`}
        >
          <Image
            src="/brand/twinsdev-mark-v3.webp"
            alt=""
            width={747}
            height={382}
            className="h-auto w-7 transition-transform duration-300 ease-out group-hover/logo:scale-110 sm:w-8"
          />
          <span className="font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-[0.04em] text-white">
            TWINSDEV
          </span>
        </a>

        <ul
          className="mx-auto hidden min-w-0 items-center gap-0.5 sm:gap-2 lg:flex"
        >
          {LIENS.map((s) => {
            const actif = enCours === s.id;
            return (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  data-section={s.id}
                  aria-current={actif ? "location" : undefined}
                  className={`relative flex h-11 items-center rounded-md px-1 font-[family-name:var(--font-display)] text-[12px] font-semibold transition-colors duration-200 sm:px-2 sm:text-[14px] xl:px-3 xl:text-[15px] ${FOCUS} ${
                    actif ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {s.label}
                  {/* Soulignement de la section en cours : glisse d'un lien à l'autre */}
                  {actif && (
                    <motion.span
                      layoutId="nav-repere"
                      aria-hidden
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                      className="absolute inset-x-1 bottom-1.5 h-[2px] rounded-full bg-accent shadow-[0_0_10px_rgba(74,222,128,0.8)] sm:inset-x-2 xl:inset-x-3"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Téléphone et tablette : bouton menu (trois traits qui deviennent une croix) */}
        <button
          ref={boutonRef}
          type="button"
          aria-expanded={menu}
          aria-controls="menu-sections"
          aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setMenu((m) => !m)}
          className={`ml-auto grid h-11 w-11 place-items-center rounded-lg lg:hidden ${FOCUS}`}
        >
          <span aria-hidden className="relative block h-4 w-6">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`absolute left-0 h-[3px] w-6 rounded-full bg-accent transition-[transform,opacity,top] duration-300 motion-reduce:transition-none ${
                  i === 0 ? (menu ? "top-[6.5px] rotate-45" : "top-0") : i === 1 ? (menu ? "top-[6.5px] opacity-0" : "top-[6.5px]") : menu ? "top-[6.5px] -rotate-45" : "top-[13px]"
                }`}
              />
            ))}
          </span>
        </button>

        {/* Menu déplié sous la barre */}
        <AnimatePresence>
          {menu && (
            <motion.div
              id="menu-sections"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EXPO_OUT }}
              className="absolute inset-x-3 top-full mt-2 rounded-2xl border border-white/10 bg-[#070b13]/95 p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:inset-x-6 lg:hidden"
            >
              <ul className="grid grid-cols-2 gap-1">
                {LIENS.map((s) => {
                  const actif = enCours === s.id;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        aria-current={actif ? "location" : undefined}
                        onClick={() => setMenu(false)}
                        className={`flex min-h-12 items-center gap-2.5 rounded-xl px-4 font-[family-name:var(--font-display)] text-[15px] font-semibold transition-colors ${FOCUS} ${
                          actif ? "bg-accent/10 text-white" : "text-white/75 hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${actif ? "bg-accent shadow-[0_0_8px_rgba(74,222,128,0.9)]" : "bg-white/20"}`} />
                        {s.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progression de lecture de la page, au ras du bas de la barre */}
        <motion.span
          aria-hidden
          style={{ scaleX: reduce ? scrollYProgress : progression }}
          className={`pointer-events-none absolute inset-x-3 bottom-0 h-px origin-left bg-gradient-to-r from-accent/0 via-accent/70 to-teal-300/70 transition-opacity duration-500 sm:inset-x-6 ${defile ? "opacity-100" : "opacity-0"}`}
        />
      </div>
    </motion.nav>
  );
}
