"use client";

import { Fragment, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue, type Variants } from "motion/react";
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
  "lg:col-start-2 lg:row-start-1 lg:row-span-4",
  "lg:col-start-2 lg:row-start-5 lg:row-span-6",
  "lg:col-start-1 lg:row-start-1 lg:row-span-10",
  "lg:col-start-3 lg:row-start-1 lg:row-span-6",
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
      className={`group relative flex min-h-[300px] w-[84%] shrink-0 snap-center flex-col sm:w-auto overflow-hidden rounded-[22px] bg-[#0d1117] ring-1 ring-inset ring-white/[0.07] shadow-[0_24px_48px_-28px_rgba(0,0,0,0.9)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-28px_rgba(34,197,94,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:min-h-0 ${PLACE[index] ?? ""}`}
    >
      <div className="relative min-h-[220px] flex-1 overflow-hidden lg:min-h-0">
        <Image
          src={`/services/${service.slug}.webp`}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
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
      className="bg-[#0a0d12]"
    >
      <button
        type="button"
        aria-expanded={ouverte}
        aria-controls={id}
        data-ouvert={ouverte}
        onClick={() => setOuverte((o) => !o)}
        className="group relative flex h-full min-h-[170px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden px-6 py-8 text-center outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:min-h-[250px]"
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

/** Grand écran assez haut : les groupes de spécialités s'empilent au défilement. */
const ECRAN_PILE = "(min-width: 1024px) and (min-height: 640px)";
const suivrePile = (cb: () => void) => {
  const m = window.matchMedia(ECRAN_PILE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Les spécialités par groupes de trois : une carte par groupe. */
const GROUPES = Array.from({ length: Math.ceil(SPECIALTIES.length / 3) }, (_, g) => SPECIALTIES.slice(g * 3, g * 3 + 3));

/**
 * Une carte de trois spécialités. En pile (grand écran), elle reste collée en haut, un peu plus bas que la
 * précédente ; quand les suivantes passent par-dessus, elle rétrécit et s'assombrit légèrement.
 */
function GroupeCarte({
  groupe,
  g,
  progres,
  pile,
  reduce,
}: {
  groupe: Specialty[];
  g: number;
  progres: MotionValue<number>;
  pile: boolean;
  reduce: boolean;
}) {
  const reste = GROUPES.length - 1 - g;
  const echelle = useTransform(progres, [g / GROUPES.length, 1], [1, 1 - reste * 0.05]);
  const ombre = useTransform(progres, [g / GROUPES.length, 1], [0, reste * 0.25]);
  const anime = pile && !reduce && reste > 0;

  return (
    <div className={pile ? "sticky" : ""} style={pile ? { top: 96 + g * 18 } : undefined}>
      <motion.div
        style={anime ? { scale: echelle, transformOrigin: "50% 0%" } : undefined}
        className="relative overflow-hidden rounded-[20px] border border-white/10 bg-white/10 shadow-[0_-18px_40px_-20px_rgba(0,0,0,0.9)]"
      >
        <ul className="grid grid-cols-1 gap-px md:grid-cols-3">
          {groupe.map((s, i) => (
            <SpecialtyCell key={s.title} item={s} index={g * 3 + i} reduce={reduce} />
          ))}
        </ul>
        {anime && (
          <motion.span aria-hidden style={{ opacity: ombre }} className="pointer-events-none absolute inset-0 bg-black" />
        )}
      </motion.div>
    </div>
  );
}

/**
 * « Nos spécialités » : trois cartes de trois spécialités. Sur grand écran, elles s'empilent au défilement,
 * chacune glissant par-dessus la précédente ; ailleurs, elles se suivent simplement.
 */
function SpecialtiesPanel({ reduce }: { reduce: boolean }) {
  const pile = useSyncExternalStore(suivrePile, () => window.matchMedia(ECRAN_PILE).matches, () => false);
  const zone = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: zone, offset: ["start start", "end end"] });

  return (
    <div>
      <Kicker index="02">Nos spécialités</Kicker>
      <div ref={zone} className="flex flex-col gap-4 lg:gap-0">
        {GROUPES.map((groupe, g) => (
          <Fragment key={g}>
            {g > 0 && pile && <div aria-hidden className="h-[28vh]" />}
            <GroupeCarte groupe={groupe} g={g} progres={scrollYProgress} pile={pile} reduce={reduce} />
          </Fragment>
        ))}
      </div>
    </div>
  );
}


/** Section « Services » : ce qu'on fait (cartes), nos spécialités (panneau), puis le déroulé d'un projet. */
export default function ServicesSection() {
  const reduce = useReducedMotion() ?? false;
  // Téléphone : carte de service affichée dans le carrousel
  const grille = useRef<HTMLDivElement>(null);
  const [carte, setCarte] = useState(0);
  const pas = (el: HTMLDivElement) => (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth;
  const suivreCarte = () => {
    const el = grille.current;
    if (el) setCarte(Math.round(el.scrollLeft / (pas(el) + 16)));
  };
  const allerCarte = (i: number) => {
    const el = grille.current;
    if (el) el.scrollTo({ left: i * (pas(el) + 16), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section id="services" aria-labelledby="services-titre" className="relative scroll-mt-24 px-4 pb-24 pt-10 sm:px-8 lg:pb-32 lg:pt-14">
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
        {/* Téléphone : les cartes se font glisser à gauche et à droite ; à partir de sm : grille (bento sur grand écran) */}
        <div
          ref={grille}
          onScroll={suivreCarte}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[repeat(10,54px)] [&::-webkit-scrollbar]:hidden"
        >
          {SERVICES.map((service, i) => (
            <ServiceCard key={service.slug} service={service} index={i} reduce={reduce} />
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-1 sm:hidden">
          {SERVICES.map((service, i) => (
            <button
              key={service.slug}
              type="button"
              onClick={() => allerCarte(i)}
              aria-label={`Voir : ${service.title}`}
              aria-current={carte === i ? "true" : undefined}
              className="grid h-11 w-8 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  carte === i ? "w-6 bg-gradient-to-r from-accent to-teal-400" : "w-2.5 bg-white/25"
                }`}
              />
            </button>
          ))}
        </div>

        {/* ── 02 · Nos spécialités ── */}
        <div id="specialites" className="mt-20 scroll-mt-24 lg:mt-28">
          <SpecialtiesPanel reduce={reduce} />
        </div>

        {/* ── 03 · Déroulé d'un projet ── */}
        <div id="deroule" className="mt-20 scroll-mt-24 lg:mt-28">
          <ProjectSteps reduce={reduce} entete={<Kicker index="03">Comment se passe un projet</Kicker>} />
        </div>
      </div>
    </section>
  );
}
