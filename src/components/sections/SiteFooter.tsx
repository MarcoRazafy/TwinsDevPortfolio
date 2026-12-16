import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { SECTIONS, SITE } from "@/lib/site";
import { TWINSCHAT_URL } from "@/lib/twinschat";
import Year from "./Year";

/** Pied de page : logo, LinkedIn et TwinsChat à gauche ; liens et téléphones à droite ; mentions légales en bas. */
export default function SiteFooter() {
  return (
    // pb-28 : la bulle TwinsChat (fixe, en bas à droite) ne recouvre pas la dernière ligne
    <footer className="border-t border-white/10 px-4 pb-28 pt-10 sm:px-8">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-8">
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
          {/* ── Gauche : le logo, puis LinkedIn et TwinsChat ── */}
          <div className="flex flex-col items-start gap-5">
            <a
              href="#accueil"
              className="flex min-h-11 items-center gap-2.5 rounded-lg font-[family-name:var(--font-display)] text-[17px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Image src="/brand/twinsdev-mark-v3.webp" alt="" width={747} height={382} className="h-auto w-7" />
              {SITE.name}
            </a>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {SITE.linkedin && (
                <a
                  href={SITE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${SITE.name} sur LinkedIn (nouvel onglet)`}
                  title="LinkedIn"
                  className="flex min-h-11 items-center rounded-lg px-1 opacity-85 transition-[opacity,transform] duration-200 hover:-translate-y-0.5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Image src="/brand/linkedin-logo.webp" alt="" width={466} height={118} className="h-6 w-auto" />
                </a>
              )}
              <a
                href={TWINSCHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TwinsChat, notre messagerie (nouvel onglet)"
                title="TwinsChat"
                className="flex min-h-11 items-center gap-2 rounded-lg px-1 font-[family-name:var(--font-display)] text-[16px] font-semibold opacity-85 transition-[opacity,transform] duration-200 hover:-translate-y-0.5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Image src="/brand/twinschat-logo.webp" alt="" width={407} height={330} className="h-auto w-7" />
                TwinsChat
              </a>
            </div>
          </div>

          {/* ── Droite : les liens, puis les téléphones ── */}
          <div className="flex flex-col items-start gap-5 sm:items-end">
            {/* min-h-11 : une cible assez haute pour le doigt, même si le texte ne fait qu'une ligne */}
            <nav aria-label="Pied de page" className="flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-muted sm:justify-end">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="inline-flex min-h-11 items-center rounded-md px-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {s.label}
                </a>
              ))}
            </nav>
            {/* Téléphones : un appui lance l'appel (lien tel: au format international) */}
            {SITE.phones.length > 0 && (
              <div className="sm:text-right">
                <p id="footer-telephone" className="mb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-white/40">
                  Appelez-nous
                </p>
                <ul aria-labelledby="footer-telephone" className="flex flex-wrap gap-x-6 sm:justify-end">
                  {SITE.phones.map((p) => (
                    <li key={p.tel}>
                      <a
                        href={`tel:${p.tel}`}
                        aria-label={`Appeler le ${p.display}`}
                        className="group inline-flex min-h-11 items-center gap-2 rounded-md text-[15px] font-medium tabular-nums tracking-wide text-white/75 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Phone size={16} strokeWidth={2.2} aria-hidden className="text-accent-strong/80 transition-colors group-hover:text-accent-strong" />
                        {p.display}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-[13px] text-muted">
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
      </div>
    </footer>
  );
}
