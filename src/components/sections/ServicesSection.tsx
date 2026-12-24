"use client";

import { Fragment, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
  type Variants,
} from "motion/react";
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

/* Animation propre à chaque photo, jouée seulement quand elle est à l'écran */
const VIES: Record<string, { mouvement: TargetAndTransition; duree: number; origine?: string } | undefined> = {
  // Téléphones posés en l'air : ils flottent et se balancent en 3D
  applications: {
    mouvement: { y: [0, -12, 0, 8, 0], rotate: [0, 0.9, 0, -0.9, 0], rotateY: [0, 7, 0, -7, 0], rotateX: [0, -4, 0, 4, 0] },
    duree: 11,
  },
  // Ordinateur : on s'approche lentement de l'écran, puis on recule
  "sites-web": { mouvement: { scale: [1, 1.08, 1] }, duree: 12, origine: "50% 38%" },
  // Deux ordinateurs : ils pivotent doucement, comme sur un plateau tournant
  plateformes: { mouvement: { rotateY: [-6, 6, -6], y: [0, -6, 0] }, duree: 14 },
  // Capture du site : elle défile lentement de haut en bas, comme si on parcourait la page
  hebergement: { mouvement: { y: ["4%", "-4%", "4%"] }, duree: 16 },
};
const REPOS: TargetAndTransition = { y: 0, rotate: 0, rotateX: 0, rotateY: 0, scale: 1 };

/* Curseur du terminal (photo serveurs-vps.webp, 730 × 700 px) : position et taille en pourcentage de l'image */
const TERMINAL = { largeur: 730, hauteur: 700, curseur: { left: "32.4%", top: "64.3%", width: "1.2%", height: "2.3%" } };

/**
 * Visuel d'un service. Chaque photo vit à sa façon (VIES). Le terminal des serveurs reste immobile : seul son
 * curseur clignote. Rien ne bouge si le visiteur réduit les animations.
 */
function PhotoVivante({ slug, reduce }: { slug: string; reduce: boolean }) {
  const cadre = useRef<HTMLDivElement>(null);
  const aLEcran = useInView(cadre);
  const vie = VIES[slug];
  const image = (
    <Image
      src={`/services/${slug}.webp`}
      alt=""
      fill
      unoptimized
      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
      className="object-cover"
    />
  );

  if (slug === "serveurs-vps") {
    return (
      <div ref={cadre} className="relative min-h-[220px] flex-1 overflow-hidden [container-type:size] lg:min-h-0">
        {/* Boîte aux proportions de l'image, qui couvre le cadre : le curseur se place en % de l'image */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: `max(100cqw, 100cqh * ${TERMINAL.largeur} / ${TERMINAL.hauteur})`,
            aspectRatio: `${TERMINAL.largeur} / ${TERMINAL.hauteur}`,
          }}
        >
          {image}
          {/* Un carré noir recouvre le curseur une demi-seconde sur deux : il clignote */}
          <span aria-hidden className="clignote absolute bg-black" style={TERMINAL.curseur} />
        </div>
      </div>
    );
  }

  const anime = Boolean(vie) && aLEcran && !reduce;
  return (
    <div ref={cadre} className="relative min-h-[220px] flex-1 overflow-hidden [perspective:900px] lg:min-h-0">
      {/* Un peu plus grande que son cadre, pour bouger sans montrer de bord vide */}
      <motion.div
        className="absolute -inset-[8%]"
        style={{ transformOrigin: vie?.origine }}
        animate={anime && vie ? vie.mouvement : REPOS}
        transition={anime && vie ? { duration: vie.duree, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
      >
        {image}
      </motion.div>
    </div>
  );
}

/**
 * Carte d'un service dans la grille bento : visuel du service, nom dans un bandeau en bas. Au survol, au focus
 * clavier ou d'un toucher (un second la referme), un voile flouté monte avec le nom, la description et ce qui
 * est inclus, marqué d'une barre aux couleurs du service.
 * La photo a sa propre animation, selon ce qu'elle montre (voir PhotoVivante).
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
      <PhotoVivante slug={service.slug} reduce={reduce} />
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

/** Grand écran assez haut : les spécialités s'empilent par groupes de trois ; ailleurs, une par une. */
const ECRAN_GROUPES = "(min-width: 1024px) and (min-height: 640px)";
const suivreEcran = (cb: () => void) => {
  const m = window.matchMedia(ECRAN_GROUPES);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const enGroupes = (taille: number) =>
  Array.from({ length: Math.ceil(SPECIALTIES.length / taille) }, (_, g) => SPECIALTIES.slice(g * taille, g * taille + taille));
const PAR_TROIS = enGroupes(3);
const UNE_PAR_UNE = enGroupes(1);

/** Réglages de la pile : décalage entre cartes, recul par carte posée dessus, place pour défiler entre deux. */
const PILE_GRAND = { haut: 96, pas: 18, recul: 0.05, ombre: 0.25, espace: "h-[28vh]" };
const PILE_TELEPHONE = { haut: 80, pas: 10, recul: 0.03, ombre: 0.12, espace: "h-[18vh]" };

/**
 * Une carte de spécialités (trois sur grand écran, une sur téléphone). Elle reste collée en haut, un peu plus bas
 * que la précédente ; quand les suivantes passent par-dessus, elle rétrécit et s'assombrit légèrement.
 */
function GroupeCarte({
  groupe,
  g,
  total,
  debut,
  progres,
  reglages,
  reduce,
}: {
  groupe: Specialty[];
  g: number;
  total: number;
  debut: number;
  progres: MotionValue<number>;
  reglages: typeof PILE_GRAND;
  reduce: boolean;
}) {
  const reste = total - 1 - g;
  const echelle = useTransform(progres, [g / total, 1], [1, 1 - reste * reglages.recul]);
  const ombre = useTransform(progres, [g / total, 1], [0, reste * reglages.ombre]);
  const anime = !reduce && reste > 0;

  return (
    <div className="sticky" style={{ top: reglages.haut + g * reglages.pas }}>
      <motion.div
        style={anime ? { scale: echelle, transformOrigin: "50% 0%" } : undefined}
        className="relative overflow-hidden rounded-[20px] border border-white/10 bg-white/10 shadow-[0_-18px_40px_-20px_rgba(0,0,0,0.9)]"
      >
        <ul className={`grid grid-cols-1 gap-px ${groupe.length > 1 ? "md:grid-cols-3" : ""}`}>
          {groupe.map((s, i) => (
            <SpecialtyCell key={s.title} item={s} index={debut + i} reduce={reduce} />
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
 * « Nos spécialités » : les cartes s'empilent au défilement, chacune glissant par-dessus la précédente.
 * Grand écran : les spécialités par cartes de trois. Téléphone et tablette : une carte par spécialité.
 */
function SpecialtiesPanel({ reduce }: { reduce: boolean }) {
  const grand = useSyncExternalStore(suivreEcran, () => window.matchMedia(ECRAN_GROUPES).matches, () => false);
  const groupes = grand ? PAR_TROIS : UNE_PAR_UNE;
  const reglages = grand ? PILE_GRAND : PILE_TELEPHONE;
  const zone = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: zone, offset: ["start start", "end end"] });

  return (
    <div>
      <Kicker index="02">Nos spécialités</Kicker>
      <div ref={zone} className="flex flex-col">
        {groupes.map((groupe, g) => (
          <Fragment key={`${groupes.length}-${g}`}>
            {g > 0 && <div aria-hidden className={reglages.espace} />}
            <GroupeCarte
              groupe={groupe}
              g={g}
              total={groupes.length}
              debut={g * groupes[0].length}
              progres={scrollYProgress}
              reglages={reglages}
              reduce={reduce}
            />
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
