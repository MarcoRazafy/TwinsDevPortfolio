import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion, type Transition } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Twin } from "@/lib/team";
import { TECH, techColor, techLabel, type TechKey } from "@/lib/tech";

/* Dessin au trait derrière la photo : une courbe avec ses poignées (design) ou des cubes (serveurs, conteneurs).
   Sur la carte de devant, il se dessine, flotte doucement et un éclat lumineux le parcourt. */
const COURBE = "M60 320 C 70 190 170 95 300 90 C 340 89 385 120 400 160";
const cube = (x: number, y: number, s: number) => {
  const w = s * 0.866;
  const h = s / 2;
  return `M${x} ${y - s} L${x + w} ${y - h} L${x} ${y} L${x - w} ${y - h} Z M${x - w} ${y - h} V${y - h + s} L${x} ${y + s} L${x + w} ${y - h + s} V${y - h} M${x} ${y} V${y + s}`;
};
const CUBES: [number, number, number][] = [
  [330, 80, 70],
  [70, 200, 55],
  [265, 205, 45],
];

/** Flottement lent et infini, décalé pour chaque élément. */
const flotte = (anime: boolean, delai: number, ampleur = 7) => ({
  animate: anime ? { y: [0, -ampleur, 0] } : { y: 0 },
  transition: (anime
    ? { duration: 6 + delai, repeat: Infinity, ease: "easeInOut", delay: delai }
    : { duration: 0.6 }) as Transition,
});
/** Poignée de courbe qui pivote lentement autour de son point d'ancrage (le petit carré). */
const pivote = (anime: boolean, cx: number, cy: number, angle: number, delai: number) => ({
  style: { transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box" as const },
  animate: anime ? { rotate: [0, angle, 0] } : { rotate: 0 },
  transition: (anime
    ? { duration: 5 + delai, repeat: Infinity, ease: "easeInOut", delay: delai }
    : { duration: 0.6 }) as Transition,
});
/** Le trait se dessine quand la carte arrive (déjà dessiné si le visiteur réduit les animations). */
const trace = (fige: boolean, delai = 0) => ({
  initial: fige ? false : { pathLength: 0 },
  animate: { pathLength: 1 },
  transition: { duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: delai } as Transition,
});
/** Éclat lumineux qui court le long du trait. */
function Eclat({ d, anime, duree }: { d: string; anime: boolean; duree: number }) {
  if (!anime) return null;
  return (
    <motion.path
      d={d}
      className="stroke-[3]"
      style={{ filter: "drop-shadow(0 0 4px currentColor)" }}
      initial={{ pathLength: 0.1, pathOffset: 0, opacity: 0 }}
      animate={{ pathOffset: [0, 0.9], opacity: [0, 1, 1, 0] }}
      transition={{ duration: duree, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.8 }}
    />
  );
}

function Courbe({ anime, fige }: { anime: boolean; fige: boolean }) {
  return (
    <>
      <motion.path d={COURBE} {...trace(fige)} />
      <Eclat d={COURBE} anime={anime} duree={4.5} />
      {/* Poignées de la courbe : elles pivotent comme si on les ajustait */}
      <motion.g {...pivote(anime, 88, 185, -10, 0)}>
        <path d="M18 225 L 88 185" />
        <rect x="82" y="179" width="12" height="12" />
        <circle cx="18" cy="225" r="5" className="fill-current" />
      </motion.g>
      <motion.g {...pivote(anime, 300, 90, 12, 1.5)}>
        <path d="M300 90 L 362 58" />
        <rect x="294" y="84" width="12" height="12" />
        <circle cx="362" cy="58" r="5" className="fill-current" />
      </motion.g>
    </>
  );
}
function Cubes({ anime, fige }: { anime: boolean; fige: boolean }) {
  return (
    <>
      {CUBES.map(([x, y, s], i) => (
        <motion.g key={i} {...flotte(anime, i * 1.2, 6 + i * 2)}>
          <motion.path d={cube(x, y, s)} {...trace(fige, i * 0.2)} />
          <Eclat d={cube(x, y, s)} anime={anime} duree={5 + i} />
        </motion.g>
      ))}
    </>
  );
}

type Props = {
  twin: Twin;
  /** Carte au premier plan (l'autre est derrière, dans l'ombre). */
  active: boolean;
  /** Présentation affichée par-dessus la photo. */
  ouvert?: boolean;
  /** Appui sur la photo : affiche ou cache la présentation (carte de devant seulement). */
  onBascule?: () => void;
  /** Flèche ronde à droite du nom : fait passer `suivant` devant (carte de devant seulement). */
  onSuivant?: () => void;
  suivant?: string;
};

/**
 * Carte d'un profil : photo détourée sur un fond coloré avec un dessin au trait qui raconte son métier, le nom,
 * le rôle et toutes ses compétences qui défilent en bas. Un appui sur la photo montre sa présentation par-dessus,
 * sur un fond flouté ; un second appui revient à la photo. Tous les textes sont facultatifs (admin).
 */
export function TwinCard({ twin, active, ouvert = false, onBascule, onSuivant, suivant }: Props) {
  const groupes = twin.skills?.flatMap((g) => g.items) ?? [];
  const competences: TechKey[] = [...new Set(groupes.length ? groupes : twin.stack)];
  const resume = twin.bio[0];
  const aDetails = Boolean(twin.tagline || resume || twin.does.length);
  const idDetails = `presentation-${twin.slug}`;
  const fond = useRef<SVGSVGElement>(null);
  const aLEcran = useInView(fond);
  const reduce = useReducedMotion() ?? false;
  const anime = active && aLEcran && !reduce;

  return (
    <div
      className="group/carte relative flex h-full flex-col overflow-hidden rounded-[30px] border bg-[#0a0f16] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] transition-colors duration-500"
      style={{ borderColor: active ? `${twin.accent}55` : "rgba(255,255,255,0.08)" }}
    >
      {/* ── Photo sur son fond, et la présentation par-dessus ── */}
      <div
        className="relative min-h-0 flex-1 overflow-hidden"
        style={{ background: `radial-gradient(75% 85% at 50% 40%, ${twin.accent}4d, #06100d 78%)` }}
      >
        <svg
          ref={fond}
          aria-hidden
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full fill-none stroke-current stroke-[1.4]"
          style={{ color: twin.accent, opacity: 0.75 }}
        >
          {twin.slug === "loic" ? <Cubes anime={anime} fige={reduce} /> : <Courbe anime={anime} fige={reduce} />}
        </svg>
        <Image
          src={twin.image.src}
          alt={active ? `Portrait de ${twin.name}` : ""}
          width={twin.image.width}
          height={twin.image.height}
          sizes="(min-width: 640px) 520px, 85vw"
          draggable={false}
          className={`absolute bottom-0 left-1/2 h-[97%] w-auto max-w-none origin-bottom -translate-x-1/2 select-none transition-transform duration-500 ease-out motion-reduce:transition-none ${ouvert ? "scale-[1.06]" : "group-hover/carte:scale-[1.03]"}`}
        />

        {aDetails && (
          <div
            id={idDetails}
            inert={!ouvert}
            className={`absolute inset-0 z-[2] flex flex-col justify-end gap-3 bg-[#05080d]/60 p-5 pt-14 backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none sm:gap-4 sm:p-8 ${ouvert ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            {(twin.tagline || resume) && (
              <div className="flex flex-col gap-2 border-l-[3px] pl-4" style={{ borderColor: twin.accent }}>
                {twin.tagline && (
                  <p className="font-[family-name:var(--font-display)] text-[clamp(1.05rem,2.2vw,1.45rem)] font-semibold leading-snug text-white">
                    {twin.tagline}
                  </p>
                )}
                {resume && (
                  <p className="line-clamp-4 text-[13.5px] leading-relaxed text-white/80 sm:line-clamp-6 sm:text-[14.5px]">{resume}</p>
                )}
              </div>
            )}
            {twin.does.length > 0 && (
              <ul className="grid list-none gap-1 pl-4 text-[13px] text-white/90 sm:gap-1.5 sm:text-[14px]">
                {twin.does.map((ligne) => (
                  <li key={ligne} className="flex gap-2">
                    <span aria-hidden style={{ color: twin.accent }}>
                      ›
                    </span>
                    {ligne}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {onBascule && aDetails && (
          <>
            <button
              type="button"
              onClick={onBascule}
              aria-expanded={ouvert}
              aria-controls={idDetails}
              aria-label={ouvert ? `Revenir à la photo de ${twin.name}` : `Voir la présentation de ${twin.name}`}
              className="absolute inset-0 z-[3] cursor-pointer rounded-t-[30px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute right-4 top-4 z-[4] rounded-full bg-black/45 px-3 py-1 text-[12px] font-semibold text-white/85 backdrop-blur"
            >
              {ouvert ? "Retour à la photo" : "Touchez pour en savoir plus"}
            </span>
          </>
        )}
      </div>

      {/* ── Nom, rôle, flèche ── */}
      <div className="flex items-start justify-between gap-4 px-6 pt-5 sm:px-8">
        <div className="min-w-0">
          <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-none tracking-[-0.035em] text-white [overflow-wrap:anywhere]">
            {twin.name}
          </h3>
          {twin.role && (
            <p className="mt-2 text-[15px] font-semibold leading-snug" style={{ color: twin.accent }}>
              {twin.role}
            </p>
          )}
        </div>
        {onSuivant ? (
          <button
            type="button"
            onClick={onSuivant}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Voir ${suivant}`}
            title={`Voir ${suivant}`}
            className="grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full text-[#04130a] transition-[scale,box-shadow] duration-300 ease-out hover:scale-105 hover:shadow-[0_0_26px_-4px_rgba(74,222,128,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
            style={{ background: twin.accent }}
          >
            <ArrowRight size={20} strokeWidth={2.4} aria-hidden />
          </button>
        ) : (
          <span
            aria-hidden
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-[1.5px]"
            style={{ borderColor: twin.accent, color: twin.accent }}
          >
            <ArrowUpRight size={20} strokeWidth={2.2} />
          </span>
        )}
      </div>

      {/* ── Toutes les compétences, qui défilent sans fin, sur les deux cartes, sans jamais s'arrêter ni repartir de zéro ── */}
      <div className="defile-hote mx-6 mt-5 border-t border-white/10 py-4 sm:mx-8">
        <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <ul
            aria-label={`Compétences de ${twin.name}`}
            className="defile flex w-max list-none"
            style={{ "--duree": `${Math.max(20, competences.length * 2.6)}s` } as CSSProperties}
          >
            {/* La liste est doublée pour boucler sans saut ; la copie est cachée aux lecteurs d'écran */}
            {[...competences, ...competences].map((key, i) => (
              <li
                key={`${key}-${i}`}
                aria-hidden={i >= competences.length || undefined}
                className="flex shrink-0 items-center gap-2 pr-7 text-[14px] text-white/85"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden style={{ fill: techColor(key) }}>
                  <path d={TECH[key].icon.path} />
                </svg>
                {techLabel(key)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
