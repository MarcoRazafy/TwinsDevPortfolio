import type { ReactNode } from "react";
import Image from "next/image";
import type { Twin } from "@/lib/team";
import { TECH, techColor, techLabel, type TechKey } from "@/lib/tech";

/* Les trois technos montrées en bas de la carte (sinon : les trois premières de sa pile) */
const PHARES: Record<string, TechKey[]> = {
  marco: ["figma", "react", "nextjs"],
  loic: ["nodejs", "postgresql", "docker"],
};

/* Dessin au trait derrière la photo : une courbe avec ses poignées (design) ou des cubes (serveurs, conteneurs) */
function Courbe() {
  return (
    <>
      <path d="M60 320 C 70 190 170 95 300 90 C 340 89 385 120 400 160" />
      <path d="M18 225 L 88 185 M300 90 L 362 58" />
      <rect x="82" y="179" width="12" height="12" />
      <rect x="294" y="84" width="12" height="12" />
      <circle cx="18" cy="225" r="5" className="fill-current" />
      <circle cx="362" cy="58" r="5" className="fill-current" />
    </>
  );
}
const cube = (x: number, y: number, s: number) => {
  const w = s * 0.866;
  const h = s / 2;
  return `M${x} ${y - s} L${x + w} ${y - h} L${x} ${y} L${x - w} ${y - h} Z M${x - w} ${y - h} V${y - h + s} L${x} ${y + s} L${x + w} ${y - h + s} V${y - h} M${x} ${y} V${y + s}`;
};
function Cubes() {
  return <path d={`${cube(330, 80, 70)} ${cube(70, 200, 55)} ${cube(265, 205, 45)}`} />;
}

/**
 * Carte d'un profil : photo détourée sur un fond coloré avec un dessin au trait qui raconte son métier,
 * puis le prénom, le rôle, un bouton (`action`) et ses trois technos phares avec leur logo.
 */
export function TwinCard({ twin, active, action }: { twin: Twin; active: boolean; action?: ReactNode }) {
  const phares = (PHARES[twin.slug] ?? twin.stack).slice(0, 3);
  return (
    <div
      className="group/carte relative flex h-full flex-col overflow-hidden rounded-[28px] border bg-[#0a0f16] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] transition-colors duration-500"
      style={{ borderColor: active ? `${twin.accent}55` : "rgba(255,255,255,0.08)" }}
    >
      {/* ── Photo sur son fond ── */}
      <div
        className="relative min-h-0 flex-1 overflow-hidden"
        style={{ background: `radial-gradient(75% 85% at 50% 40%, ${twin.accent}4d, #06100d 78%)` }}
      >
        <svg
          aria-hidden
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full fill-none stroke-current stroke-[1.4]"
          style={{ color: twin.accent, opacity: 0.75 }}
        >
          {twin.slug === "loic" ? <Cubes /> : <Courbe />}
        </svg>
        <Image
          src={twin.image.src}
          alt={active ? `Portrait de ${twin.name}` : ""}
          width={twin.image.width}
          height={twin.image.height}
          sizes="(min-width: 1024px) 460px, 90vw"
          draggable={false}
          className="absolute bottom-0 left-1/2 h-[97%] w-auto max-w-none -translate-x-1/2 select-none transition-transform duration-500 ease-out group-hover/carte:scale-[1.03] motion-reduce:transition-none"
          style={{ transformOrigin: "50% 100%" }}
        />
      </div>

      {/* ── Prénom, rôle, technos ── */}
      <div className="px-6 pb-5 pt-5 sm:px-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,2.8rem)] font-semibold leading-none tracking-[-0.035em] text-white">
              {twin.name}
            </p>
            <p className="mt-2 text-[15px] font-semibold leading-snug" style={{ color: twin.accent }}>
              {twin.role}
            </p>
          </div>
          {action}
        </div>
        <ul className="mt-5 flex list-none justify-between gap-3 border-t border-white/10 pt-4" aria-label={`Technos phares de ${twin.name}`}>
          {phares.map((key) => (
            <li key={key} className="flex items-center gap-2 text-[14px] text-white/85">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden style={{ fill: techColor(key) }}>
                <path d={TECH[key].icon.path} />
              </svg>
              {techLabel(key)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
