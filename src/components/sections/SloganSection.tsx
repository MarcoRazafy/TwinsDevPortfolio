import type { CSSProperties } from "react";

/** Éclats lumineux autour du slogan (position en %, taille en px). */
const SPARKS = [
  { x: 12, y: 22, s: 18 },
  { x: 86, y: 18, s: 14 },
  { x: 78, y: 74, s: 22 },
  { x: 20, y: 78, s: 12 },
  { x: 50, y: 10, s: 10 },
  { x: 93, y: 48, s: 10 },
];

/** Étoile à quatre branches. */
function Spark({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className="drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]">
      <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z" fill="#86efac" />
    </svg>
  );
}

const MOTS = ["VOUS", "SURPRENDRE"];
const TOTAL = MOTS.join("").length;

/**
 * Un cube plein portant une lettre (inspiration : les cubes en bois « UX / UI »).
 * Vrai volume en CSS 3D, immobile : la face avant reste à plat (lettre nette), le dessus et les côtés fuient
 * vers un point de fuite commun placé au-dessus de la rangée, comme des blocs posés vus légèrement de haut.
 * La teinte glisse du vert au turquoise d'un cube à l'autre ; --f est la couleur de la face avant.
 */
function Cube({ lettre, index }: { lettre: string; index: number }) {
  const turquoise = Math.round((index / (TOTAL - 1)) * 100);
  const teinte = { "--f": `color-mix(in oklab, #2dd4bf ${turquoise}%, #4ade80)` } as CSSProperties;

  return (
    <span className="relative block h-[var(--c)] w-[var(--c)] [transform-style:preserve-3d]" style={teinte}>
      {/* Dessus : éclairé */}
      <span
        className="absolute inset-0 origin-top [transform:rotateX(-90deg)]"
        style={{ background: "linear-gradient(to top, color-mix(in oklab, var(--f) 62%, white), color-mix(in oklab, var(--f) 38%, white))" }}
      />
      {/* Côtés : dans l'ombre (un seul est visible, selon la place du cube par rapport au centre) */}
      <span
        className="absolute inset-0 origin-left [transform:rotateY(90deg)]"
        style={{ background: "linear-gradient(to right, color-mix(in oklab, var(--f) 58%, #03140c), color-mix(in oklab, var(--f) 40%, #03140c))" }}
      />
      <span
        className="absolute inset-0 origin-right [transform:rotateY(-90deg)]"
        style={{ background: "linear-gradient(to left, color-mix(in oklab, var(--f) 58%, #03140c), color-mix(in oklab, var(--f) 40%, #03140c))" }}
      />
      {/* Face avant : la lettre, sombre sur vert (contraste élevé) */}
      <span
        className="absolute inset-0 grid place-items-center rounded-[3px] font-[family-name:var(--font-display)] font-bold leading-none text-[#03140c] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-2px_0_rgba(3,20,12,0.18)]"
        style={{
          fontSize: "calc(var(--c) * 0.6)",
          background: "linear-gradient(165deg, color-mix(in oklab, var(--f) 80%, white), var(--f) 55%, color-mix(in oklab, var(--f) 86%, #03140c))",
        }}
      >
        {lettre}
      </span>
    </span>
  );
}

/**
 * Bande « promesse » : « Notre objectif : » en grand, puis « VOUS SURPRENDRE » écrit en cubes pleins,
 * une lettre par cube. Aucune animation : la bande est entièrement fixe. Sur mobile, les deux mots
 * s'empilent pour garder des cubes lisibles. Les lecteurs d'écran lisent la phrase entière, une fois.
 */
export default function SloganSection() {
  let rang = 0;

  return (
    <section
      id="promesse"
      aria-labelledby="promesse-titre"
      className="relative isolate flex min-h-[60vh] items-center overflow-hidden px-4 pb-10 pt-28 sm:px-8 lg:pb-12 lg:pt-36"
    >
      {/* Halo et trame */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[620px] w-[min(1100px,120vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),rgba(45,212,191,0.08)_55%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(190,255,220,0.16)_1px,transparent_1.4px)] [background-size:28px_28px] opacity-40 [mask-image:radial-gradient(55%_60%_at_50%_50%,#000,transparent)]"
      />

      {/* Éclats lumineux */}
      {SPARKS.map((sp, i) => (
        <span key={i} aria-hidden className="pointer-events-none absolute opacity-85" style={{ left: `${sp.x}%`, top: `${sp.y}%` }}>
          <Spark size={sp.s} />
        </span>
      ))}

      <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center text-center">
        <p className="mb-8 flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.2em] text-accent-strong">
          <span aria-hidden className="h-px w-8 bg-gradient-to-r from-transparent to-accent/70" />
          Nos projets
          <span aria-hidden className="h-px w-8 bg-gradient-to-l from-transparent to-accent/70" />
        </p>

        <h2
          id="promesse-titre"
          className="flex flex-col items-center font-[family-name:var(--font-display)] text-[clamp(2.7rem,8vw,6.6rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
        >
          {/* La phrase entière pour les lecteurs d'écran ; l'affichage en cubes est décoratif */}
          <span className="sr-only">Notre objectif : vous surprendre.</span>

          <span aria-hidden className="block text-white/90">
            Notre objectif :
          </span>

          {/* Rangée de cubes : --c est l'arête d'un cube ; point de fuite commun au-dessus de la rangée */}
          <span
            aria-hidden
            className="mt-[0.42em] flex flex-col items-center gap-[calc(var(--c)*0.55)] tracking-normal [--c:8.2vw] [perspective-origin:50%_-380px] [perspective:1200px] sm:flex-row sm:gap-[calc(var(--c)*0.5)] sm:[--c:clamp(2rem,5.5vw,4.4rem)]"
          >
            {MOTS.map((mot) => (
              <span key={mot} className="relative flex gap-[calc(var(--c)*0.08)] [transform-style:preserve-3d]">
                {/* Ombre portée et lueur au sol, sous les cubes */}
                <span className="pointer-events-none absolute inset-x-[2%] top-[calc(100%-var(--c)*0.12)] h-[calc(var(--c)*0.4)] rounded-[50%] bg-black/80 blur-[10px] [transform:translateZ(-2px)]" />
                <span className="pointer-events-none absolute inset-x-[8%] top-full h-[calc(var(--c)*0.5)] rounded-[50%] bg-accent/20 blur-2xl [transform:translateZ(-3px)]" />
                {[...mot].map((lettre) => {
                  const index = rang++;
                  return <Cube key={index} lettre={lettre} index={index} />;
                })}
              </span>
            ))}
          </span>
        </h2>
      </div>
    </section>
  );
}
