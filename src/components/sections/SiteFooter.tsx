import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUp, ArrowUpRight, Mail, Phone } from "lucide-react";
import { SITE } from "@/lib/site";
import { TWINSCHAT_URL } from "@/lib/twinschat";
import Year from "./Year";

/** Liens du pied de page, dans l'ordre de la page (plus détaillés que le menu du haut). */
const LIENS = [
  { href: "#projets", label: "Projets" },
  { href: "#services", label: "Services" },
  { href: "#specialites", label: "Spécialités" },
  { href: "#deroule", label: "Plan" },
  { href: "#apropos", label: "Équipe" },
  { href: "#avis", label: "Avis" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
] as const;

/** Pied de page : liens à gauche, e-mail et téléphones à droite ; puis les cartes TwinsDev, LinkedIn et TwinsChat ; mentions légales en bas. */
export default function SiteFooter() {
  return (
    // pb-20 : la bulle TwinsChat (fixe, en bas à droite) ne recouvre pas le bas du pied de page
    <footer className="overflow-hidden border-t border-white/10 px-4 pb-20 pt-10 sm:px-8">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-8">
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
          {/* ── Liens à gauche ; e-mail et téléphones à droite ── */}
          {/* min-h-11 : une cible assez haute pour le doigt, même si le texte ne fait qu'une ligne */}
          <nav aria-label="Pied de page" className="flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-muted sm:self-start">
            {LIENS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-md px-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {l.label}
              </a>
            ))}
          </nav>
          {/* Coordonnées : icône téléphone et numéros, puis l'e-mail avec son icône (bloc aligné à gauche, posé à droite sur grand écran) */}
          <div className="flex flex-col items-start sm:justify-self-end">
            {SITE.phones.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-2 text-[15px] text-muted">
                <Phone size={19} strokeWidth={1.8} aria-hidden className="mr-1 shrink-0" />
                {SITE.phones.map((p, i) => (
                  <span key={p.tel} className="inline-flex items-center gap-x-2">
                    {i > 0 && (
                      <span aria-hidden className="font-normal text-white/30">
                        /
                      </span>
                    )}
                    <a
                      href={`tel:${p.tel}`}
                      aria-label={`Appeler le ${p.display}`}
                      className="inline-flex min-h-11 items-center rounded-md tabular-nums transition-colors duration-200 hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {p.display}
                    </a>
                  </span>
                ))}
              </p>
            )}
            {SITE.email && (
              <a
                href={`mailto:${SITE.email}`}
                aria-label={`Écrire à ${SITE.email}`}
                className="group inline-flex min-h-11 items-center gap-3 rounded-md text-[15px] text-muted transition-colors duration-200 hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Mail size={19} strokeWidth={1.8} aria-hidden className="text-muted transition-colors group-hover:text-accent-strong" />
                {SITE.email}
              </a>
            )}
          </div>
        </div>
        {/* ── Cartes : TwinsDev, LinkedIn et TwinsChat ── */}
        <div className="grid gap-3 sm:grid-cols-3">
          <Carte href="#accueil" libelle="Studio web" nom={`${SITE.name}, retour en haut de page`} haut>
            <Image src="/brand/twinsdev-mark-v3.webp" alt="" width={747} height={382} className="h-auto w-7" />
            <span className="font-[family-name:var(--font-display)] text-[16px] font-semibold text-white">{SITE.name}</span>
          </Carte>
          {SITE.linkedin && (
            <Carte href={SITE.linkedin} libelle="Suivez-nous sur" nom={`${SITE.name} sur LinkedIn (nouvel onglet)`}>
              <Image src="/brand/linkedin-vert.webp" alt="" width={458} height={104} className="h-5 w-auto" />
            </Carte>
          )}
          <Carte href={TWINSCHAT_URL} libelle="Échangez sur" nom="TwinsChat, notre messagerie (nouvel onglet)">
            <Image src="/brand/twinschat-logo.webp" alt="" width={407} height={330} className="h-auto w-7" />
            <span className="font-[family-name:var(--font-display)] text-[16px] font-semibold text-white">TwinsChat</span>
          </Carte>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-[13px] text-muted">
          <Link
            href="/confidentialite"
            className="inline-flex min-h-9 items-center rounded-md px-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Politique de confidentialité
          </Link>
          <span className="ml-auto">
            © <Year /> {SITE.name}
          </span>
        </div>
        {/* Grand « TWINSDEV » en contour, discret, qui s’allume au survol ; le texte s'étire pile sur toute la largeur.
            Police système non variable : la police du site, variable, dessine des traits parasites en contour. */}
        <svg aria-hidden viewBox="0 0 1000 150" className="-mt-5 w-full select-none opacity-45 transition-[opacity,filter] duration-500 hover:opacity-100 hover:drop-shadow-[0_0_14px_rgba(34,197,94,0.45)] motion-reduce:transition-none sm:-mt-7">
          <defs>
            <linearGradient id="pied-contour" x1="0" x2="1">
              <stop offset="0" stopColor="#22c55e" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#2dd4bf" stopOpacity="0.35" />
              <stop offset="1" stopColor="#22c55e" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <text
            x="500"
            y="138"
            textAnchor="middle"
            textLength="996"
            lengthAdjust="spacingAndGlyphs"
            fill="none"
            stroke="url(#pied-contour)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            className="font-[family-name:'Arial_Black',Arial,sans-serif] text-[170px] font-black"
          >
            TWINSDEV
          </text>
        </svg>
      </div>
    </footer>
  );
}

/** Carte du pied de page : petit libellé à gauche, logo et flèche à droite. */
function Carte({ href, libelle, nom, haut = false, children }: { href: string; libelle: string; nom: string; haut?: boolean; children: ReactNode }) {
  const Fleche = haut ? ArrowUp : ArrowUpRight;
  return (
    <a
      href={href}
      aria-label={nom}
      {...(haut ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      className="group flex min-h-16 items-center justify-between gap-4 rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-inset ring-white/[0.06] transition-[background-color,box-shadow] duration-200 hover:bg-white/[0.07] hover:ring-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="max-w-[8.5rem] font-mono text-[11px] uppercase leading-snug tracking-[0.12em] text-white/50">{libelle}</span>
      <span className="flex items-center gap-2.5">
        {children}
        <Fleche
          size={18}
          aria-hidden
          className={`ml-1.5 text-white/45 transition-[color,transform] duration-200 group-hover:text-accent-strong motion-reduce:transition-none ${haut ? "group-hover:-translate-y-0.5" : "group-hover:-translate-y-0.5 group-hover:translate-x-0.5"}`}
        />
      </span>
    </a>
  );
}
