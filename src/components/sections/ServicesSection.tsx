"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import Image from "next/image";
import { ChevronUp } from "lucide-react";
import { SERVICES, SPECIALTIES, type Service, type Specialty } from "@/lib/services";
import { INSET, RAISED, RAISED_SM, SURFACE } from "./neumorphism";
import ProjectSteps from "./ProjectSteps";
import SectionHead from "./SectionHead";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;
const VIEWPORT = { once: true, margin: "-10% 0px" } as const;
const pad = (n: number) => String(n).padStart(2, "0");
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

/**
 * Carte d'un service en forme de dossier, dans la matière « relief doux » du site : fond du dossier avec son
 * onglet, une feuille rangée dedans, et la face avant (icône dans un creux éclairé de la couleur du service,
 * numéro, titre). La feuille, qui porte la description, monte au survol, au focus clavier, ou d'un toucher
 * (un second toucher la range) ; la face avant s'incline alors vers l'avant.
 */
function ServiceCard({ service, index, reduce }: { service: Service; index: number; reduce: boolean }) {
  const Icon = service.icon;
  const [ouvert, setOuvert] = useState(false);
  const sortie = "group-hover:-translate-y-[124px] group-focus-visible:-translate-y-[124px] group-data-[ouvert=true]:-translate-y-[124px]";
  const incline =
    "group-hover:[transform:rotateX(-12deg)] group-focus-visible:[transform:rotateX(-12deg)] group-data-[ouvert=true]:[transform:rotateX(-12deg)]";
  const mouvement = "duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none";

  return (
    <motion.article
      variants={cardIn}
      custom={index}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={VIEWPORT}
      tabIndex={0}
      data-ouvert={ouvert}
      onClick={() => {
        if (sansSurvol()) setOuvert((o) => !o);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (sansSurvol()) setOuvert((o) => !o);
        }
      }}
      aria-labelledby={`service-${service.slug}`}
      style={{ "--accent-card": service.accent } as CSSProperties}
      className="group relative h-[340px] rounded-[28px] outline-none [perspective:1100px] [-webkit-tap-highlight-color:transparent] [@media(hover:none)]:cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-[#05070c]"
    >
      {/* Fond du dossier, avec son onglet et ses trois points */}
      <div aria-hidden className={`absolute inset-x-0 bottom-0 top-[104px] rounded-[26px] bg-[#0a0e12] ${RAISED}`}>
        <span className="absolute -top-[22px] left-0 h-[40px] w-[46%] rounded-t-[18px] bg-[#0a0e12] shadow-[0_-6px_14px_-8px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.05)]" />
        <span className="absolute -top-[12px] left-[18px] flex gap-1.5">
          {[0, 1, 2].map((d) => (
            <span key={d} className="h-[7px] w-[7px] rounded-full bg-white/25" />
          ))}
        </span>
      </div>

      {/* Carte rangée dans le dossier, façon carte bancaire : puce, sans contact, marque en coin, description */}
      <div
        className={`absolute inset-x-[7%] top-[112px] flex h-[210px] flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-[linear-gradient(140deg,#1c242b_0%,#11171c_55%,#0b1014_100%)] px-4 pb-4 pt-3 shadow-[0_-10px_24px_-10px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.07)] transition-transform ${mouvement} ${sortie}`}
      >
        {/* Décor : ondes et trame de points */}
        <svg aria-hidden viewBox="0 0 300 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          {[0, 10, 20, 30, 40].map((d) => (
            <path
              key={d}
              d={`M-10 ${70 + d}C60 ${20 + d} 120 ${130 + d} 190 ${70 + d}S290 ${10 + d} 320 ${50 + d}`}
              fill="none"
              stroke="white"
              strokeOpacity={0.045}
              strokeWidth={1}
            />
          ))}
        </svg>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.09)_1px,transparent_1.3px)] [background-size:7px_7px] [mask-image:linear-gradient(to_bottom,transparent_35%,#000)]"
        />

        {/* Marque en coin, dans un arc clair */}
        <span aria-hidden className="absolute right-0 top-0 h-[54px] w-[124px] rounded-bl-[54px] bg-white/[0.07]" />
        <span
          aria-hidden
          className="absolute right-0 top-0 flex h-[46px] w-[112px] items-center justify-end rounded-bl-[46px] bg-[linear-gradient(135deg,#f4f7f8,#cfd8dc)] pr-3.5 font-[family-name:var(--font-display)] text-[14px] font-bold italic tracking-[-0.02em] text-[#0b1014]"
        >
          Twins<span className="text-[#16a34a]">Dev</span>
        </span>

        {/* Puce aux couleurs TwinsDev, avec le logo, et symbole sans contact */}
        <span aria-hidden className="relative flex items-center gap-2">
          <span className="relative grid h-[26px] w-[36px] place-items-center overflow-hidden rounded-[6px] border border-accent/45 bg-[linear-gradient(135deg,#123323,#0b1014_60%,#0d2a2a)] shadow-[0_0_14px_-2px_rgba(34,197,94,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]">
            <span className="absolute inset-y-0 left-[30%] w-px bg-accent/20" />
            <span className="absolute inset-y-0 right-[30%] w-px bg-accent/20" />
            <span className="absolute inset-x-0 top-1/2 h-px bg-teal-300/20" />
            <Image src="/brand/twinsdev-mark-v3.webp" alt="" width={747} height={382} className="relative h-auto w-[22px]" />
          </span>
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="var(--accent-card)" strokeWidth={1.6} strokeLinecap="round">
            <path d="M5 4.5a5 5 0 0 1 0 7" />
            <path d="M8 2.5a8 8 0 0 1 0 11" opacity={0.75} />
            <path d="M11 1a11 11 0 0 1 0 14" opacity={0.5} />
          </svg>
        </span>

        <p className="relative mt-4 text-[13.5px] leading-[1.5] text-white/75">{service.pitch}</p>
        <span aria-hidden className="relative mt-2.5 font-mono text-[11px] tracking-[0.28em] text-white/30">
          •••• •••• •••• {pad(index + 1)}
        </span>
      </div>

      {/* Face avant du dossier : numéro et flèche aux coins du haut, icône au centre, titre dessous */}
      <div
        className={`absolute inset-x-0 bottom-0 top-[132px] flex origin-bottom flex-col items-center justify-center rounded-[26px] px-5 pb-5 pt-7 text-center ${SURFACE} ${RAISED_SM} transition-transform ${mouvement} ${incline}`}
      >
        <span
          aria-hidden
          className={`absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full font-mono text-[11.5px] text-white/50 transition-colors duration-500 group-hover:text-accent-strong group-focus-visible:text-accent-strong group-data-[ouvert=true]:text-accent-strong ${SURFACE} ${RAISED_SM}`}
        >
          {pad(index + 1)}
        </span>
        <span
          aria-hidden
          className={`absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-white/40 transition-colors duration-500 group-hover:text-accent-strong group-focus-visible:text-accent-strong group-data-[ouvert=true]:text-accent-strong ${SURFACE} ${RAISED_SM}`}
        >
          <ChevronUp
            size={16}
            strokeWidth={2.4}
            className={`transition-transform ${mouvement} group-hover:rotate-180 group-focus-visible:rotate-180 group-data-[ouvert=true]:rotate-180`}
          />
        </span>

        {/* Icône : éteinte au repos, elle s'allume quand la feuille sort */}
        <span aria-hidden className="relative">
          <span
            className="absolute -inset-5 scale-75 rounded-full opacity-0 blur-xl transition-[opacity,transform] duration-500 group-hover:scale-100 group-hover:opacity-70 group-focus-visible:scale-100 group-focus-visible:opacity-70 group-data-[ouvert=true]:scale-100 group-data-[ouvert=true]:opacity-70 motion-reduce:transition-none"
            style={{ background: "radial-gradient(closest-side, var(--accent-card), transparent)" }}
          />
          <span className={`relative grid h-16 w-16 place-items-center overflow-hidden rounded-[20px] bg-[#0a0f13] ${INSET}`}>
            <span
              className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[ouvert=true]:opacity-100"
              style={{ background: "radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--accent-card) 30%, transparent), transparent 70%)" }}
            />
            <Icon
              size={28}
              strokeWidth={2}
              className="relative text-white/30 transition-[color,filter,transform] duration-500 ease-out group-hover:scale-110 group-hover:text-[var(--accent-card)] group-hover:drop-shadow-[0_0_10px_var(--accent-card)] group-focus-visible:scale-110 group-focus-visible:text-[var(--accent-card)] group-focus-visible:drop-shadow-[0_0_10px_var(--accent-card)] group-data-[ouvert=true]:scale-110 group-data-[ouvert=true]:text-[var(--accent-card)] group-data-[ouvert=true]:drop-shadow-[0_0_10px_var(--accent-card)]"
            />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-white/15 transition-[background-color,box-shadow] duration-500 group-hover:bg-accent group-hover:shadow-[0_0_8px_rgba(74,222,128,0.9)] group-focus-visible:bg-accent group-focus-visible:shadow-[0_0_8px_rgba(74,222,128,0.9)] group-data-[ouvert=true]:bg-accent group-data-[ouvert=true]:shadow-[0_0_8px_rgba(74,222,128,0.9)]" />
          </span>
        </span>

        <h3
          id={`service-${service.slug}`}
          className="mt-4 font-[family-name:var(--font-display)] text-[1.25rem] font-bold leading-tight tracking-[-0.02em] text-balance"
        >
          {service.title}
        </h3>
      </div>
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
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
