"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Twin } from "@/lib/team";
import { TwinCard } from "./TwinCard";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

/* Pile de cartes : la personne choisie devant ; l'autre derrière, en haut à droite, plus petite et dans l'ombre */
const FRONT = { x: "0%", y: "0%", scale: 1, opacity: 1, filter: "brightness(1) saturate(1)" };
const BACK = { x: "30%", y: "-6%", scale: 0.8, opacity: 0.9, filter: "brightness(0.55) saturate(0.75)" };

/**
 * « L'équipe derrière vos projets » : les deux cartes empilées, au centre (la personne choisie devant).
 * On change avec la flèche de la carte, en touchant la carte de derrière ou en faisant glisser. Un appui sur la photo affiche la présentation par-dessus.
 */
export default function TeamSwitcher({ team }: { team: Twin[] }) {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const count = team.length;

  const select = useCallback((j: number) => {
    setOuvert(false);
    setIndex(j);
  }, []);
  const step = useCallback(
    (s: number) => {
      setOuvert(false);
      setIndex((i) => (i + s + count) % count);
    },
    [count],
  );

  /* ── Bascule automatique : 10 s après chaque changement, on passe à l'autre profil ──
     Le minuteur repart de zéro quand le visiteur choisit lui-même ; il s'arrête hors écran et pendant la lecture
     d'une présentation. */
  const [onScreen, setOnScreen] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!onScreen || ouvert || count < 2) return;
    const id = window.setTimeout(() => setIndex((index + 1) % count), 10000);
    return () => window.clearTimeout(id);
  }, [onScreen, ouvert, count, index]);

  // Glisser les cartes : la distance et l'élan du geste décident du sens. Un glisser n'ouvre pas la présentation.
  const aGlisse = useRef(false);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const power = info.offset.x + info.velocity.x * 0.2;
    if (power < -60) step(1);
    else if (power > 60) step(-1);
    window.setTimeout(() => (aGlisse.current = false), 0);
  };
  const basculer = () => {
    if (aGlisse.current) return;
    setOuvert((o) => !o);
  };

  const twin = team[index];
  if (!twin) return null;

  return (
    <div ref={hostRef} className="flex flex-col items-center">
      {/* ── Cartes empilées, au centre (on les fait glisser) ── */}
      <div className="flex w-full justify-start sm:justify-center sm:pr-[100px]">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-12% 0px" }}
          transition={reduce ? { duration: 0.3 } : { duration: 0.9, ease: EXPO_OUT }}
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          dragMomentum={false}
          onDragStart={() => (aGlisse.current = true)}
          onDragEnd={onDragEnd}
          className="relative w-[88%] max-w-[520px] cursor-grab active:cursor-grabbing sm:w-full"
        >
          <div className="relative aspect-[3/4.6] sm:aspect-[4/5]">
            {team.map((t, j) => {
              const front = j === index;
              return (
                <motion.div
                  key={t.slug}
                  aria-hidden={!front}
                  title={front ? undefined : `Voir ${t.name}`}
                  onClick={front ? undefined : () => select(j)}
                  className={`absolute inset-0 ${front ? "" : "cursor-pointer"}`}
                  style={{ zIndex: front ? 2 : 1, transformOrigin: "50% 60%" }}
                  initial={false}
                  animate={front ? FRONT : BACK}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20, mass: 0.9 }}
                >
                  <TwinCard
                    twin={t}
                    active={front}
                    ouvert={front && ouvert}
                    onBascule={front ? basculer : undefined}
                    action={
                      front && count > 1 ? (
                        /* Flèche de la carte de devant : fait passer l'autre personne devant */
                        <button
                          type="button"
                          onClick={() => step(1)}
                          onPointerDown={(e) => e.stopPropagation()}
                          aria-label={`Voir ${team[(j + 1) % count].name}`}
                          title={`Voir ${team[(j + 1) % count].name}`}
                          className="grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full text-[#04130a] transition-[scale,box-shadow] duration-300 ease-out hover:scale-105 hover:shadow-[0_0_26px_-4px_rgba(74,222,128,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
                          style={{ background: t.accent }}
                        >
                          <ArrowRight size={20} strokeWidth={2.4} aria-hidden />
                        </button>
                      ) : (
                        <span
                          aria-hidden
                          className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-[1.5px]"
                          style={{ borderColor: t.accent, color: t.accent }}
                        >
                          <ArrowUpRight size={20} strokeWidth={2.2} />
                        </span>
                      )
                    }
                  />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
