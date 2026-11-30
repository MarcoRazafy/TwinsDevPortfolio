"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import { openAssistant } from "@/components/phone/assistant-bridge";
import HelpCard, { ARROW, BTN_PRIMARY, LiveDot } from "./HelpCard";

/** Sous la FAQ : « Une autre question ? » et un bouton qui ouvre l'assistant TwinsDev dans le téléphone. */
export default function AskAssistant() {
  return (
    <HelpCard
      index={0}
      icon={<MessageCircle size={24} strokeWidth={2} />}
      badge={
        <>
          <LiveDot />
          Réponse immédiate
        </>
      }
      title="Une autre question ?"
      description="L'assistant TwinsDev vous répond tout de suite sur nos services, nos projets et notre façon de travailler."
      actions={
        <button type="button" onClick={openAssistant} className={BTN_PRIMARY}>
          Discuter avec l&apos;assistant
          <ArrowUpRight size={17} aria-hidden className={ARROW} />
        </button>
      }
      note="Gratuit, sans inscription."
    />
  );
}
