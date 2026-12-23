"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import type { Twin } from "@/lib/team";
import { TwinCard } from "./TwinCard";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const RESSORT = { type: "spring", stiffness: 140, damping: 20, mass: 0.9 } as const;

/* Pile de cartes : la personne choisie devant ; l'autre derrière, en haut à droite et plus petite.
   On n'anime que transform et opacity (le GPU s'en charge) : l'ombre de la carte de derrière est un voile. */
const DEVANT = { x: "0%", y: "0%", scale: 1 };
const DERRIERE = { x: "30%", y: "-6%", scale: 0.8 };

/**
 * « L'équipe derrière vos projets » : les deux cartes empilées, au centre (la personne choisie devant).
 * On change avec la flèche de la carte, en touchant la carte de derrière ou en faisant glisser ; un appui sur
 * la photo affiche la présentation par-dessus. Sans action du visiteur, l'autre profil passe devant après 10 s.
 */
export default function TeamSwitcher({ team }: { team: Twin[] }) {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const [visible, setVisible] = useState(false);
  const hote = useRef<HTMLDivElement>(null);
  const aGlisse = useRef(false);
  const count = team.length;

  const aller = useCallback((j: number) => {
    setOuvert(false);
    setIndex(j);
  }, []);
  const suivant = (index + 1) % count;

  // Minuteur : repart à chaque changement ; arrêté hors écran et pendant la lecture d'une présentation
  useEffect(() => {
    const el = hote.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || ouvert || count < 2) return;
    const id = window.setTimeout(() => setIndex(suivant), 10000);
    return () => window.clearTimeout(id);
  }, [visible, ouvert, count, suivant]);

  // Glisser : la distance et l'élan du geste décident du sens. Un glisser n'ouvre pas la présentation.
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const elan = info.offset.x + info.velocity.x * 0.2;
    if (elan < -60) aller(suivant);
    else if (elan > 60) aller((index - 1 + count) % count);
    window.setTimeout(() => (aGlisse.current = false), 0);
  };
  const basculer = () => {
    if (!aGlisse.current) setOuvert((o) => !o);
  };

  if (!count) return null;

  return (
    <div ref={hote} className="flex w-full justify-start sm:justify-center sm:pr-[100px]">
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
        className="relative aspect-[3/4.6] w-[88%] max-w-[520px] cursor-grab active:cursor-grabbing sm:aspect-[4/5] sm:w-full"
      >
        {team.map((t, j) => {
          const devant = j === index;
          return (
            <motion.div
              key={t.slug}
              aria-hidden={!devant}
              title={devant ? undefined : `Voir ${t.name}`}
              onClick={devant ? undefined : () => aller(j)}
              className={`absolute inset-0 origin-[50%_60%] ${devant ? "z-[2]" : "z-[1] cursor-pointer"}`}
              initial={false}
              animate={devant ? DEVANT : DERRIERE}
              transition={reduce ? { duration: 0 } : RESSORT}
            >
              <TwinCard
                twin={t}
                active={devant}
                ouvert={devant && ouvert}
                onBascule={devant ? basculer : undefined}
                onSuivant={devant && count > 1 ? () => aller(suivant) : undefined}
                suivant={team[suivant]?.name}
              />
              {/* Voile qui met la carte de derrière dans l'ombre */}
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-[30px] bg-[#03060a]"
                initial={false}
                animate={{ opacity: devant ? 0 : 0.5 }}
                transition={reduce ? { duration: 0 } : { duration: 0.45 }}
              />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
