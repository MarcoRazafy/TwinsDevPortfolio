"use client";

import { useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { initials, type Testimonial } from "@/lib/testimonials";

/** Hauteur de défilement (en hauteur d'écran) consacrée à chaque avis pendant que le paquet reste épinglé. */
const PAR_AVIS = 0.55;
/** Écran assez haut pour garder le paquet à l'écran pendant le défilement. */
const ECRAN_EPINGLE = "(min-height: 600px)";
const suivreEcran = (cb: () => void) => {
  const m = window.matchMedia(ECRAN_EPINGLE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/**
 * Les avis en paquet de cartes inclinées. Le paquet reste épinglé à l'écran ; au défilement, la carte du dessus
 * s'envole vers le haut et dévoile la suivante, qui se redresse. Après le dernier avis, la page reprend.
 * Écran trop bas : les cartes se suivent simplement, à plat.
 */
export default function TestimonialsShowcase({ testimonials }: { testimonials: Testimonial[] }) {
  const reduce = useReducedMotion() ?? false;
  const epingle = useSyncExternalStore(suivreEcran, () => window.matchMedia(ECRAN_EPINGLE).matches, () => false);
  const piste = useRef<HTMLDivElement>(null);
  const n = testimonials.length;
  const { scrollYProgress } = useScroll({ target: piste, offset: ["start start", "end end"] });
  // Entrée : le paquet arrive penché et se redresse en montant dans l'écran
  const { scrollYProgress: entree } = useScroll({ target: piste, offset: ["start end", "start start"] });
  const penche = useTransform(entree, [0, 1], [-10, 0]);

  if (!epingle) {
    return (
      <div className="mx-auto flex max-w-[400px] flex-col gap-5">
        {testimonials.map((t) => (
          <CarteAvis key={t.id} t={t} />
        ))}
      </div>
    );
  }

  return (
    <div ref={piste} style={{ height: `calc(100vh + ${(n - 1) * PAR_AVIS * 100}vh)` }}>
      <div className="sticky top-[72px] flex h-[calc(100vh-72px)] items-center justify-center">
        <motion.div
          style={reduce ? undefined : { rotate: penche }}
          className="grid w-[min(88vw,380px)] [grid-template-areas:'pile'] *:[grid-area:pile]"
        >
          {testimonials.map((t, i) => (
            <CartePaquet key={t.id} t={t} i={i} n={n} progres={scrollYProgress} reduce={reduce} />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Une carte du paquet. Sa profondeur suit le défilement : derrière, elle est décalée et tournée en éventail ;
 * au premier plan, elle est droite ; quand son tour est passé, elle monte hors de l'écran.
 */
function CartePaquet({
  t,
  i,
  n,
  progres,
  reduce,
}: {
  t: Testimonial;
  i: number;
  n: number;
  progres: MotionValue<number>;
  reduce: boolean;
}) {
  const rang = useTransform(progres, (p) => i - p * Math.max(1, n - 1));
  const y = useTransform(rang, (d) => (d < 0 ? `${d * 125}%` : `${Math.min(d, 4) * 10}px`));
  const x = useTransform(rang, (d) => (d > 0 ? Math.min(d, 4) * 12 : 0));
  const rotate = useTransform(rang, (d) => (d > 0 ? Math.min(d, 4) * 5 : 0));
  const scale = useTransform(rang, (d) => (d > 0 ? 1 - Math.min(d, 4) * 0.025 : 1));
  const opacity = useTransform(rang, (d) => (d < -0.6 ? Math.max(0, 1 + (d + 0.6) * 2.5) : d > 4 ? 0 : 1));

  return (
    <motion.div
      style={reduce ? { y, opacity, zIndex: n - i } : { x, y, rotate, scale, opacity, zIndex: n - i }}
      className="origin-bottom-left"
    >
      <CarteAvis t={t} />
    </motion.div>
  );
}

/** La carte : logo TwinsDev, avis, puis l'entreprise et la personne qui le donne. */
function CarteAvis({ t }: { t: Testimonial }) {
  return (
    <figure className="flex h-full min-h-[420px] flex-col items-center rounded-[22px] border border-accent/40 bg-[#07090d] px-7 py-8 text-center shadow-[0_30px_60px_-30px_rgba(0,0,0,0.95),0_0_40px_-24px_rgba(34,197,94,0.6)]">
      <Image
        src="/brand/twinsdev-mark-v3.webp"
        alt=""
        width={747}
        height={382}
        className="h-9 w-auto drop-shadow-[0_0_18px_rgba(34,197,94,0.45)]"
      />
      {t.example && (
        <span className="mt-3 rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
          Exemple
        </span>
      )}
      <blockquote className="my-auto py-6 text-[16.5px] leading-relaxed text-white/90 text-pretty">{t.quote}</blockquote>
      <figcaption className="flex items-center gap-3 text-left">
        <Logo item={t} />
        <span className="min-w-0">
          <span className="block font-[family-name:var(--font-display)] text-[1.05rem] font-semibold text-white">{t.company}</span>
          <span className="block text-[13px] text-white/50">
            {[t.author, t.role].filter(Boolean).join(" · ")}
          </span>
          {t.website && (
            <a
              href={t.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] text-accent-strong transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              <ArrowUpRight size={12} aria-hidden />
            </a>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/** Logo rond de l'entreprise ; sans logo, un monogramme dégradé. */
function Logo({ item }: { item: Testimonial }) {
  return (
    <span className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/[0.06]">
      {item.logo ? (
        <Image src={item.logo} alt={`Logo ${item.company}`} fill sizes="48px" className="object-cover" />
      ) : (
        <span
          aria-hidden
          className="bg-[linear-gradient(140deg,#86efac,#2dd4bf)] bg-clip-text font-[family-name:var(--font-display)] text-[1.05rem] font-semibold text-transparent"
        >
          {initials(item.company)}
        </span>
      )}
    </span>
  );
}
