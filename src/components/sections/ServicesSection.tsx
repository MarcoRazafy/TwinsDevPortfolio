"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import Image from "next/image";
import { ChevronDown, ChevronUp, X } from "lucide-react";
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
const panelIn: Variants = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EXPO_OUT } },
};
const sweepIn: Variants = {
  hidden: { x: "0%" },
  show: { x: "420%", transition: { duration: 1.8, ease: [0.45, 0, 0.2, 1], delay: 0.35 } },
};
/* Les spécialités apparaissent une à une sur le cercle */
const orbitIn: Variants = {
  hidden: { opacity: 0, scale: 0.3 },
  show: (i: number) => ({ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 260, damping: 18, delay: 0.3 + i * 0.07 } }),
};

/* ── Carré numéroté (la couleur vient de --accent-card) ── */
const CHIP: CSSProperties = {
  background: "linear-gradient(145deg, color-mix(in srgb, var(--accent-card) 45%, white), var(--accent-card) 58%, color-mix(in srgb, var(--accent-card) 70%, #0f766e))",
};

/** Repère de partie : « 01 — Ce qu'on fait ». */
function Kicker({ index, children, className = "" }: { index: string; children: ReactNode; className?: string }) {
  return (
    <p className={`mb-6 flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-white/45 ${className}`}>
      <span className="text-accent-strong">{index}</span>
      <span aria-hidden className="h-px w-8 bg-gradient-to-r from-accent/60 to-transparent" />
      {children}
    </p>
  );
}

/** Carré en dégradé (icône), avec un reflet qui le traverse au survol. */
function Chip({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span
      aria-hidden
      style={CHIP}
      className={`relative grid shrink-0 place-items-center overflow-hidden text-[#03140c] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_12px_26px_-12px_var(--accent-card)] ${className}`}
    >
      {children}
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent_25%,rgba(255,255,255,0.7)_50%,transparent_75%)] transition-transform duration-700 ease-out group-hover:translate-x-full" />
    </span>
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

/** Vrai sur un écran de téléphone (moins de 640 px de large) ; faux pendant le rendu serveur. */
const TELEPHONE = "(max-width: 639px)";
function useEstTelephone() {
  return useSyncExternalStore(
    (changer) => {
      const mq = window.matchMedia(TELEPHONE);
      mq.addEventListener("change", changer);
      return () => mq.removeEventListener("change", changer);
    },
    () => window.matchMedia(TELEPHONE).matches,
    () => false,
  );
}

/** Une spécialité sur téléphone : ligne en relief, icône dans le carré vert et titre, sans animation. */
function SpecialtyRow({ item }: { item: Specialty }) {
  const Icon = item.icon;
  const [ouverte, setOuverte] = useState(false);
  const id = `specialite-${item.title.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <li style={{ "--accent-card": "#22c55e" } as CSSProperties} className={`rounded-[22px] ${SURFACE} ${RAISED_SM}`}>
      {/* Toucher la ligne : la définition s'affiche dessous, dans une fenêtre translucide */}
      <button
        type="button"
        aria-expanded={ouverte}
        aria-controls={id}
        onClick={() => setOuverte((o) => !o)}
        className="flex w-full cursor-pointer items-center gap-3.5 rounded-[22px] py-3 pl-3 pr-4 text-left [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Chip className="h-9 w-9 rounded-xl">
          <Icon size={18} strokeWidth={2.2} aria-hidden />
        </Chip>
        <h3 className="min-w-0 flex-1 font-[family-name:var(--font-display)] text-[1.02rem] font-semibold leading-snug text-white/85">
          {item.title}
        </h3>
        <ChevronDown size={18} aria-hidden className={`shrink-0 text-white/45 transition-transform duration-300 ${ouverte ? "rotate-180 text-accent-strong" : ""}`} />
      </button>
      <div id={id} className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${ouverte ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          <p className="mx-3 mb-3 rounded-2xl border border-accent/20 bg-[#0b1116]/60 px-4 py-3 text-[14px] leading-relaxed text-white/75 backdrop-blur-md">
            {item.definition}
          </p>
        </div>
      </div>
    </li>
  );
}

/**
 * Liaisons entre le logo et chaque spécialité : des traits qui partent du disque central et tournent avec
 * les icônes, parcourus par un flux en pointillés (du logo vers la spécialité). Le trait de la spécialité
 * survolée s'allume.
 */
function Liaisons({ rotation, total, active, reduce }: { rotation: MotionValue<number>; total: number; active: number | null; reduce: boolean }) {
  return (
    <motion.div aria-hidden style={{ rotate: rotation }} className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <defs>
          <filter id="liaison-lueur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
        </defs>
        {Array.from({ length: total }, (_, i) => {
          const angle = ((-90 + (i * 360) / total) * Math.PI) / 180;
          const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
          const x1 = +(50 + 19.6 * cos).toFixed(3);
          const y1 = +(50 + 19.6 * sin).toFixed(3);
          const x2 = +(50 + 35.6 * cos).toFixed(3);
          const y2 = +(50 + 35.6 * sin).toFixed(3);
          const allume = active === i;
          return (
            <g key={i} className="transition-opacity duration-300" opacity={active === null || allume ? 1 : 0.45}>
              {allume && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4ade80" strokeWidth={1.4} strokeLinecap="round" filter="url(#liaison-lueur)" opacity={0.7} />}
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={allume ? "#4ade80" : "rgba(74,222,128,0.3)"} strokeWidth={allume ? 0.5 : 0.35} strokeLinecap="round" strokeDasharray={allume ? undefined : "1.1 1.4"}>
                {!reduce && !allume && <animate attributeName="stroke-dashoffset" from="0" to="-5" dur="1.8s" repeatCount="indefinite" />}
              </line>
              <circle cx={x1} cy={y1} r={allume ? 0.9 : 0.6} fill="#4ade80" />
            </g>
          );
        })}
      </svg>
    </motion.div>
  );
}

/**
 * Une spécialité sur le cercle qui tourne : seule l'icône ronde est visible ; au survol (ou au focus clavier,
 * ou d'un toucher sur téléphone) le cercle s'arrête et une pilule s'ouvre depuis l'icône pour dévoiler le titre.
 */
function SpecialtyOrbit({
  item,
  index,
  total,
  rotation,
  ouverte,
  replie,
  basculer,
  survol,
}: {
  item: Specialty;
  index: number;
  total: number;
  rotation: MotionValue<number>;
  ouverte: boolean;
  /** Une fenêtre de définition est affichée : les titres restent repliés (la fenêtre montre déjà le nom). */
  replie: boolean;
  basculer: () => void;
  survol: (actif: boolean) => void;
}) {
  const Icon = item.icon;
  const depart = -90 + (index * 360) / total; // la première en haut
  const left = useTransform(rotation, (r) => `${(50 + 41 * Math.cos(((depart + r) * Math.PI) / 180)).toFixed(3)}%`);
  const top = useTransform(rotation, (r) => `${(50 + 41 * Math.sin(((depart + r) * Math.PI) / 180)).toFixed(3)}%`);
  const pilule = useRef<HTMLDivElement>(null);
  const titre = useRef<HTMLSpanElement>(null);
  const [actif, setActif] = useState(false);
  // Le titre s'ouvre toujours à droite de l'icône ; si la place manque au bord du panneau,
  // la pilule glisse vers la gauche juste ce qu'il faut pour rester entière
  const [decalage, setDecalage] = useState(0);
  const mesurer = () => {
    const el = pilule.current;
    const cadre = el?.closest("[data-orbite-cadre]")?.getBoundingClientRect();
    if (!el || !cadre || !titre.current) return;
    const bordGauche = el.getBoundingClientRect().left;
    const largeur = el.offsetWidth + titre.current.offsetWidth + 28; // icône + titre + marges du titre
    const deborde = bordGauche + largeur - (cadre.right - 12);
    setDecalage(deborde > 0 ? -Math.min(deborde, bordGauche - cadre.left - 12) : 0);
  };
  const entrer = () => {
    mesurer();
    setActif(true);
    survol(true);
  };
  const sortir = () => {
    setActif(false);
    survol(false);
  };

  return (
    <motion.li
      variants={orbitIn}
      custom={index}
      style={{ left, top, ["--accent-card" as string]: "#22c55e" }}
      className="absolute z-0 h-0 w-0 has-[:hover]:z-20 has-[:focus-visible]:z-20 has-[[data-ouvert=true]]:z-20"
    >
      <div
        ref={pilule}
        tabIndex={0}
        data-ouvert={ouverte}
        onPointerEnter={entrer}
        onPointerLeave={sortir}
        onFocus={entrer}
        onBlur={sortir}
        role="button"
        aria-expanded={ouverte}
        aria-controls="specialite-definition"
        // Un clic (ou un toucher) ouvre la fenêtre de définition ; un second la referme
        onClick={() => {
          if (!ouverte) mesurer();
          basculer();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!ouverte) mesurer();
            basculer();
          }
        }}
        style={{ marginLeft: (actif || ouverte) && !replie ? decalage : 0 }}
        className="group absolute top-0 flex -translate-y-1/2 cursor-pointer items-center rounded-full border border-transparent p-1 outline-none transition-[background-color,border-color,box-shadow,margin] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [-webkit-tap-highlight-color:transparent] hover:border-accent/30 hover:bg-[#0c1116]/95 hover:shadow-[0_16px_32px_-14px_rgba(0,0,0,0.95),0_0_26px_-10px_rgba(34,197,94,0.7)] focus-visible:border-accent/30 focus-visible:bg-[#0c1116]/95 focus-visible:ring-2 focus-visible:ring-ring data-[ouvert=true]:border-accent/30 data-[ouvert=true]:bg-[#0c1116]/95 data-[ouvert=true]:shadow-[0_16px_32px_-14px_rgba(0,0,0,0.95),0_0_26px_-10px_rgba(34,197,94,0.7)] left-0 -translate-x-[26px] [@media(hover:none)]:cursor-pointer sm:-translate-x-[28px]"
      >
        <Chip className="h-11 w-11 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_10px_24px_-10px_var(--accent-card),0_0_0_5px_rgba(12,17,22,0.9)] sm:h-12 sm:w-12">
          <Icon size={19} strokeWidth={2.2} aria-hidden className="transition-transform duration-300 group-hover:scale-110" />
        </Chip>
        <h3 className={`max-w-0 overflow-hidden font-[family-name:var(--font-display)] text-[13.5px] font-semibold text-white opacity-0 transition-[max-width,opacity,padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:max-w-[18rem] group-hover:px-3.5 group-hover:opacity-100 group-focus-visible:max-w-[18rem] group-focus-visible:px-3.5 group-focus-visible:opacity-100 group-data-[ouvert=true]:max-w-[18rem] group-data-[ouvert=true]:px-3.5 group-data-[ouvert=true]:opacity-100 motion-reduce:transition-none sm:text-[14.5px] ${replie ? "!max-w-0 !px-0 !opacity-0" : ""}`}>
          {/* Largeur fixée : le texte ne se recompose pas pendant l'ouverture ; sur téléphone, deux lignes au plus */}
          <span ref={titre} className="block w-max max-w-[12.5rem] leading-tight sm:max-w-none sm:whitespace-nowrap">{item.title}</span>
        </h3>
      </div>
    </motion.li>
  );
}

/** Petite fenêtre translucide : l'icône, le nom et la définition (deux phrases) d'une spécialité. */
function FenetreDefinition({ item, reduce, fermer }: { item: Specialty; reduce: boolean; fermer: () => void }) {
  const Icon = item.icon;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.94, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97, filter: "blur(4px)", transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, ease: EXPO_OUT }}
      style={{ ["--accent-card" as string]: "#22c55e" }}
      className="pointer-events-auto relative w-[min(78%,340px)] rounded-[24px] border border-accent/25 bg-[#0b1116]/60 p-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9),0_0_40px_-14px_rgba(34,197,94,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
    >
      <button
        type="button"
        onClick={fermer}
        aria-label="Fermer la définition"
        className="absolute right-2.5 top-2.5 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X size={16} aria-hidden />
      </button>
      <div className="flex items-center gap-3 pr-8">
        <Chip className="h-9 w-9 shrink-0 rounded-full">
          <Icon size={17} strokeWidth={2.2} aria-hidden />
        </Chip>
        <p className="font-[family-name:var(--font-display)] text-[1.02rem] font-semibold leading-tight text-white">{item.title}</p>
      </div>
      <p className="mt-3 text-[13.5px] leading-relaxed text-white/75">{item.definition}</p>
    </motion.div>
  );
}

/** Panneau « Nos spécialités » : titre et liste des spécialités, au milieu. */
function SpecialtiesPanel({ reduce }: { reduce: boolean }) {
  const [ouverte, setOuverte] = useState<number | null>(null);
  const estTelephone = useEstTelephone();
  // Le cercle fait un tour par minute ; il s'arrête quand une spécialité est survolée ou ouverte
  const rotation = useMotionValue(0);
  const survolee = useRef(false);
  const [liee, setLiee] = useState<number | null>(null);
  const cercle = useRef<HTMLDivElement>(null);
  const visible = useInView(cercle);
  const tourne = !estTelephone && !reduce && visible && ouverte === null;
  useEffect(() => {
    // La boucle n'existe que lorsque le cercle tourne : hors écran, sur téléphone ou spécialité ouverte, rien ne s'exécute
    if (!tourne) return;
    let raf = 0;
    let avant = 0;
    const pas = (ts: number) => {
      raf = requestAnimationFrame(pas);
      const delta = avant ? Math.min(ts - avant, 50) : 0;
      avant = ts;
      if (!survolee.current) rotation.set((rotation.get() + delta * 0.006) % 360);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [tourne, rotation]);
  // Fenêtre de définition ouverte : un clic hors du cercle ou Échap la referme
  useEffect(() => {
    if (ouverte === null) return;
    const ailleurs = (e: PointerEvent) => {
      if (!cercle.current?.contains(e.target as Node)) setOuverte(null);
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOuverte(null);
    };
    document.addEventListener("pointerdown", ailleurs);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", ailleurs);
      document.removeEventListener("keydown", echap);
    };
  }, [ouverte]);
  return (
    <motion.div
      variants={panelIn}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={VIEWPORT}
      data-orbite-cadre
      className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-[#070a10] p-6 sm:p-8 lg:p-12"
    >
      {/* Lueurs, trame et reflet qui balaie le panneau une seule fois */}
      <div aria-hidden className="pointer-events-none absolute -bottom-56 left-1/2 -z-10 h-[30rem] w-[min(60rem,140%)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),rgba(45,212,191,0.07)_55%,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(45,212,191,0.12),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(55%_70%_at_15%_30%,#000,transparent)]" />
      {!reduce && (
        <motion.div
          aria-hidden
          variants={sweepIn}
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-[linear-gradient(100deg,transparent,rgba(134,239,172,0.09),transparent)]"
        />
      )}

      {/* Titre et spécialités, au milieu du panneau */}
      <div className="mx-auto w-full max-w-[760px]">
        <Kicker index="02" className="justify-center">
          Nos spécialités
        </Kicker>
        {estTelephone ? (
          /* Sur téléphone : une simple liste, sans animation */
          <ul className="flex flex-col gap-3">
            {SPECIALTIES.map((s) => (
              <SpecialtyRow key={s.title} item={s} />
            ))}
          </ul>
        ) : (
          <>
            {/* Les icônes en cercle autour du logo */}
            <div ref={cercle} className="relative mx-auto aspect-square w-full max-w-[500px]">
              <div aria-hidden className="absolute inset-[9%] rounded-full border border-dashed border-white/[0.09]" />
              <div
                aria-hidden
                className="absolute inset-[9%] animate-[spin_36s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(74,222,128,0.5)_40deg,transparent_80deg)] [mask:radial-gradient(farthest-side,transparent_calc(100%-1.5px),#000_calc(100%-1px))] motion-reduce:animate-none"
              />
              <Liaisons rotation={rotation} total={SPECIALTIES.length} active={liee ?? ouverte} reduce={reduce} />
              <div aria-hidden className={`absolute inset-[31%] grid place-items-center rounded-full ${SURFACE} ${RAISED}`}>
                <div className={`grid h-[78%] w-[78%] place-items-center rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.16),transparent_70%)] ${INSET}`}>
                  <Image src="/brand/twinsdev-mark-v3.webp" alt="" width={747} height={382} className="h-auto w-[46%] drop-shadow-[0_0_14px_rgba(34,197,94,0.35)]" />
                </div>
              </div>
              {/* Fenêtre translucide au centre du cercle : la définition de la spécialité cliquée */}
              <div id="specialite-definition" aria-live="polite" className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
                <AnimatePresence mode="wait">
                  {ouverte !== null && (
                    <FenetreDefinition
                      key={ouverte}
                      item={SPECIALTIES[ouverte]}
                      reduce={reduce}
                      fermer={() => setOuverte(null)}
                    />
                  )}
                </AnimatePresence>
              </div>
              <ul>
                {SPECIALTIES.map((s, i) => (
                  <SpecialtyOrbit
                    key={s.title}
                    item={s}
                    index={i}
                    total={SPECIALTIES.length}
                    rotation={rotation}
                    ouverte={ouverte === i}
                    replie={ouverte !== null}
                    basculer={() => setOuverte((o) => (o === i ? null : i))}
                    survol={(actif) => {
                      survolee.current = actif;
                      setLiee(actif ? i : null);
                    }}
                  />
                ))}
              </ul>
            </div>
            <p className="mt-4 text-center font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/35">
              <span className="[@media(hover:none)]:hidden">Cliquez sur une icône pour sa définition</span>
              <span className="hidden [@media(hover:none)]:inline">Touchez une icône pour sa définition</span>
            </p>
          </>
        )}
      </div>
    </motion.div>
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
        <div className="mt-20 lg:mt-28">
          <SpecialtiesPanel reduce={reduce} />
        </div>

        {/* ── 03 · Déroulé d'un projet ── */}
        <div className="mt-20 lg:mt-28">
          <Kicker index="03">Comment se passe un projet</Kicker>
          <ProjectSteps reduce={reduce} />
        </div>
      </div>
    </section>
  );
}
