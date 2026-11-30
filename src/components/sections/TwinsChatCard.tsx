"use client";

import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import {
  TWINSCHAT_FICHIERS,
  TWINSCHAT_URL,
  usePlateforme,
} from "@/lib/twinschat";
import HelpCard, { ARROW, BTN_PRIMARY, BTN_SECONDARY } from "./HelpCard";

/**
 * Sous la FAQ : TwinsChat, notre messagerie. Téléchargement de l'appli du visiteur (Windows ou Android),
 * lien vers l'application web, et sous les boutons un lien vers l'appli de l'autre système.
 * iPhone, Mac et Linux (« autre ») reçoivent l'appli Android en principal : elle sert depuis le téléphone.
 */
export default function TwinsChatCard() {
  const plateforme = usePlateforme();
  const principal =
    TWINSCHAT_FICHIERS[plateforme === "windows" ? "windows" : "android"];
  const secondaire =
    TWINSCHAT_FICHIERS[plateforme === "windows" ? "android" : "windows"];

  return (
    <HelpCard
      index={0}
      icon={
        <Image
          src="/brand/twinschat.webp"
          alt=""
          width={407}
          height={330}
          className="h-auto w-9"
        />
      }
      eyebrow="Messagerie"
      badge="Web · Windows · Android"
      title="TwinsChat"
      description="Votre espace d'échange avec TwinsDev pour suivre votre projet. Créez votre compte, puis installez l'appli : c'est encore plus pratique."
      actions={
        <>
          <a
            href={principal.href}
            download={principal.fichier}
            className={BTN_PRIMARY}
          >
            <Download
              size={17}
              aria-hidden
              className="transition-transform duration-200 group-hover/btn:translate-y-0.5"
            />
            Télécharger pour {principal.systeme}
          </a>
          <a
            href={TWINSCHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={BTN_SECONDARY}
          >
            Application web
            <ArrowUpRight size={17} aria-hidden className={ARROW} />
            <span className="sr-only">
              (twinschat.ucan-mih.com, nouvel onglet)
            </span>
          </a>
        </>
      }
      note={
        <a
          href={secondaire.href}
          download={secondaire.fichier}
          className="rounded-sm underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-accent-strong hover:decoration-accent-strong/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Aussi disponible pour {secondaire.systeme}
        </a>
      }
    />
  );
}
