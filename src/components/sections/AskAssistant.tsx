"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import { openAssistant } from "@/components/phone/assistant-bridge";
import HelpCard, { ARROW, BTN_PRIMARY, LiveDot } from "./HelpCard";

/** Sous la FAQ : l'assistant TwinsDev, qui s'ouvre dans le téléphone de la page. */
export default function AskAssistant() {
  return (
    <HelpCard
      index={0}
      icon={<MessageCircle size={24} strokeWidth={2} />}
      eyebrow="Assistant TwinsDev"
      badge={
        <>
          <LiveDot />
          En ligne
        </>
      }
      title="Une réponse, tout de suite"
      description="Posez votre question à notre assistant : il vous répond sur nos services, nos projets et notre façon de travailler."
      features={["Disponible à toute heure", "Sans inscription", "S'ouvre directement sur cette page"]}
      actions={
        <button type="button" onClick={openAssistant} className={BTN_PRIMARY}>
          Discuter avec l&apos;assistant
          <ArrowUpRight size={17} aria-hidden className={ARROW} />
        </button>
      }
    />
  );
}
