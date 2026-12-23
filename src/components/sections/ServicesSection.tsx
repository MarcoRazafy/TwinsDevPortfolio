"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import Image from "next/image";
import { SERVICES, SPECIALTIES, type Service, type Specialty } from "@/lib/services";
import ProjectSteps from "./ProjectSteps";
import SectionHead from "./SectionHead";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const VIEWPORT = { once: true, margin: "-10% 0px" } as const;
/** Écran sans survol (téléphone, tablette) : là seulement, un toucher ouvre ou range la feuille. */
const sansSurvol = () => window.matchMedia("(hover: none)").matches;

/* ── Animations d'entrée (transform + opacity uniquement, jouées une fois) ── */
const cardIn: Variants = {
  hidden: { opacity: 0, y: 44, scale: 0.96 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 90, damping: 16, delay: (i % 3) * 0.1 + Math.floor(i / 3) * 0.06 },
  }),
};

/** Repère de partie : « 01 — Ce qu'on fait ». */
function Kicker({ index, children, className = "" }: { index: string; children: ReactNode; className?: string }) {
  return (
    <p className={`mb-6 flex items-center justify-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-white/45 ${className}`}>
      <span className="text-accent-strong">{index}</span>
      <span aria-hidden className="h-px w-8 bg-gradient-to-r from-accent/60 to-transparent" />
      {children}
    </p>
  );
}

/* Place de chaque carte dans la grille bento (grand écran) : hauteurs alternées d'une colonne à l'autre */
const PLACE = [
  "lg:col-start-1 lg:row-start-1 lg:row-span-4",
  "lg:col-start-2 lg:row-start-1 lg:row-span-6",
  "lg:col-start-3 lg:row-start-1 lg:row-span-6",
  "lg:col-start-1 lg:row-start-5 lg:row-span-6",
  "lg:col-start-2 lg:row-start-7 lg:row-span-4",
  "lg:col-start-3 lg:row-start-7 lg:row-span-4",
];

/**
 * Carte d'un service dans la grille bento : visuel du service, nom dans un bandeau en bas. Au survol, au focus
 * clavier ou d'un toucher (un second la referme), un voile flouté monte avec le nom, la description et ce qui
 * est inclus, marqué d'une barre aux couleurs du service.
 */
function ServiceCard({ service, index, reduce }: { service: Service; index: number; reduce: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const voir = "group-hover:opacity-100 group-focus-within:opacity-100 group-data-[ouvert=true]:opacity-100";

  return (
    <motion.article
      variants={cardIn}
      custom={index}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={VIEWPORT}
      data-ouvert={ouvert}
      onMouseLeave={() => setOuvert(false)}
      className={`group relative flex min-h-[300px] flex-col overflow-hidden rounded-[22px] bg-[#0d1117] ring-1 ring-inset ring-white/[0.07] shadow-[0_24px_48px_-28px_rgba(0,0,0,0.9)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-28px_rgba(34,197,94,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:min-h-0 ${PLACE[index] ?? ""}`}
    >
      <div className="relative min-h-[220px] flex-1 overflow-hidden lg:min-h-0">
        <Image
          src={`/services/${service.slug}.webp`}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </div>
      <h3 className="relative bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-accent/[0.08] px-5 py-4 text-center font-[family-name:var(--font-display)] text-[1.15rem] font-semibold tracking-[-0.01em] text-white">
        {service.title}
      </h3>

      {/* Détails : voile flouté, visible au survol, au focus ou après un toucher */}
      <div
        id={`service-${service.slug}`}
        className={`pointer-events-none absolute inset-0 flex items-center bg-[#070b10]/70 p-5 opacity-0 backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none ${voir}`}
      >
        <div className="flex gap-4">
          <span aria-hidden className="w-[3px] shrink-0 rounded-full" style={{ background: `linear-gradient(${service.accent}, #2dd4bf)` }} />
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-[1.3rem] font-bold leading-tight text-white">{service.title}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">{service.pitch}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {service.includes.map((x) => (
                <li key={x} className="rounded-full bg-white/[0.08] px-2.5 py-1 text-[12px] text-white/85 ring-1 ring-inset ring-white/10">
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-accent-strong">{service.pricing}</p>
          </div>
        </div>
      </div>

      {/* Toucher (écran sans survol) ou clavier : ouvre ou referme les détails */}
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={`service-${service.slug}`}
        aria-label={`${service.title} : voir le détail`}
        onClick={() => setOuvert((o) => (sansSurvol() ? !o : o))}
        className="absolute inset-0 rounded-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />
    </motion.article>
  );
}

/* Les cases de la grille apparaissent une à une */
const celluleIn: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, ease: EXPO_OUT, delay: 0.05 + i * 0.05 } }),
};

/**
 * Une spécialité dans une case de la grille, présentée comme un logo : icône et nom en blanc. Au survol, au
 * focus clavier ou d'un toucher (un second la referme), l'icône passe au vert et la définition (deux phrases)
 * se déplie sous le nom.
 */
function SpecialtyCell({ item, index, reduce }: { item: Specialty; index: number; reduce: boolean }) {
  const Icon = item.icon;
  const [ouverte, setOuverte] = useState(false);
  const id = `specialite-${index}`;
  return (
    <motion.li
      variants={celluleIn}
      custom={index}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={VIEWPORT}
      className="bg-[#0a0d12] sm:last:odd:col-span-2 lg:last:odd:col-span-1"
    >
      <button
        type="button"
        aria-expanded={ouverte}
        aria-controls={id}
        data-ouvert={ouverte}
        onClick={() => setOuverte((o) => !o)}
        className="group relative flex h-full min-h-[220px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden px-6 py-8 text-center outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:min-h-[250px]"
      >
        {/* Lueur verte qui s'allume au survol */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_45%,rgba(34,197,94,0.14),transparent_72%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[ouvert=true]:opacity-100"
        />
        {/* Le « logo » : icône et nom */}
        <span className="relative flex items-center gap-3 text-white">
          <Icon
            size={30}
            strokeWidth={1.9}
            aria-hidden
            className="shrink-0 transition-colors duration-300 group-hover:text-accent-strong group-focus-visible:text-accent-strong group-data-[ouvert=true]:text-accent-strong"
          />
          <span className="font-[family-name:var(--font-display)] text-[1.35rem] font-bold tracking-[-0.03em] sm:text-[1.45rem]">
            {item.title}
          </span>
        </span>
        {/* Définition : se déplie sous le nom (la case garde sa taille, rien ne saute autour) */}
        <span
          id={id}
          className="relative grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] group-data-[ouvert=true]:grid-rows-[1fr] motion-reduce:transition-none"
        >
          <span className="min-h-0 overflow-hidden">
            <span className="block max-w-[34ch] pt-4 text-[13.5px] leading-relaxed text-white/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[ouvert=true]:opacity-100 motion-reduce:transition-none">
              {item.definition}
            </span>
          </span>
        </span>
      </button>
    </motion.li>
  );
}

/** « Nos spécialités » : une grille de cases séparées par des traits fins, sans panneau de fond. */
function SpecialtiesPanel({ reduce }: { reduce: boolean }) {
  return (
    <div>
      <Kicker index="02">Nos spécialités</Kicker>
      <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[20px] border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALTIES.map((s, i) => (
          <SpecialtyCell key={s.title} item={s} index={i} reduce={reduce} />
        ))}
      </ul>
      <p className="mt-4 text-center font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/35">
        <span className="[@media(hover:none)]:hidden">Survolez une spécialité pour sa définition</span>
        <span className="hidden [@media(hover:none)]:inline">Touchez une spécialité pour sa définition</span>
      </p>
    </div>
  );
}


/** Section « Services » : ce qu'on fait (cartes), nos spécialités (panneau), puis le déroulé d'un projet. */
export default function ServicesSection() {
  const reduce = useReducedMotion() ?? false;

  return (
    <section id="services" aria-labelledby="services-titre" className="relative scroll-mt-24 px-4 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto w-full max-w-[1180px]">
        <SectionHead
          id="services-titre"
          title={
            <>
              Ce qu&apos;on peut faire <span className="text-glow">pour vous</span>
            </>
          }
        />

        {/* ── 01 · Ce qu'on fait ── */}
        <Kicker index="01">Ce qu&apos;on fait</Kicker>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[repeat(10,54px)]">
          {SERVICES.map((service, i) => (
            <ServiceCard key={service.slug} service={service} index={i} reduce={reduce} />
          ))}
        </div>

        {/* ── 02 · Nos spécialités ── */}
        <div id="specialites" className="mt-20 scroll-mt-24 lg:mt-28">
          <SpecialtiesPanel reduce={reduce} />
        </div>

        {/* ── 03 · Déroulé d'un projet ── */}
        <div id="deroule" className="mt-20 scroll-mt-24 lg:mt-28">
          <Kicker index="03">Comment se passe un projet</Kicker>
          <ProjectSteps reduce={reduce} />
        </div>
      </div>
    </section>
  );
}
