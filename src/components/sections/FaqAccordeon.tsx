"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { FAQ } from "@/lib/faq";
import { TWINSCHAT_URL } from "@/lib/twinschat";

/**
 * FAQ en accordéon : un panneau, les questions séparées par des traits fins, une seule ouverte à la fois.
 * Le « + » à droite tourne en « × » dans une pastille verte quand la réponse est dépliée. Rien n'est ouvert au départ.
 */
export default function FaqAccordeon() {
  const [ouverte, setOuverte] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-[880px] rounded-[28px] border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-12 sm:py-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-strong">FAQ</p>
      <p className="mt-3 max-w-[30ch] font-[family-name:var(--font-display)] text-[clamp(1.25rem,2.4vw,1.6rem)] font-medium leading-snug text-white/90">
        Vous pouvez toujours nous écrire, mais les réponses aux questions les plus fréquentes sont déjà ici.
      </p>

      <ul className="mt-9 border-t border-white/10">
        {FAQ.map((item, i) => {
          const on = ouverte === i;
          return (
            <li key={item.question} className="border-b border-white/10">
              <h3>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={on}
                  aria-controls={`faq-r-${i}`}
                  onClick={() => setOuverte(on ? null : i)}
                  className="group flex min-h-16 w-full items-center justify-between gap-6 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <span
                    className={`font-[family-name:var(--font-display)] text-[1.02rem] font-semibold transition-colors sm:text-[1.08rem] ${
                      on ? "text-white" : "text-white/80 group-hover:text-white"
                    }`}
                  >
                    {item.question}
                  </span>
                  <span
                    aria-hidden
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none ${
                      on
                        ? "rotate-45 bg-gradient-to-br from-accent to-teal-400 text-[#03140c] shadow-[0_0_18px_rgba(34,197,94,0.45)]"
                        : "text-white/55 group-hover:text-accent-strong"
                    }`}
                  >
                    <Plus size={18} strokeWidth={2} />
                  </span>
                </button>
              </h3>
              <div
                id={`faq-r-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                  on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="min-h-0 overflow-hidden" inert={!on}>
                  <p className="max-w-[62ch] pb-6 pr-12 text-[15px] leading-relaxed text-white/65">{item.answer}</p>
                  {/* La réponse parle de TwinsChat : un lien direct vers l'application */}
                  {item.answer.includes("TwinsChat") && (
                    <a
                      href={TWINSCHAT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Ouvrir TwinsChat (nouvel onglet)"
                      className="group/lien -mt-2 mb-6 inline-flex min-h-11 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Image src="/brand/twinschat-logo.webp" alt="" width={407} height={330} className="h-auto w-7" />
                      <span className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-white">TwinsChat</span>
                      <ArrowUpRight
                        size={16}
                        aria-hidden
                        className="text-white/45 transition-[color,transform] duration-200 group-hover/lien:-translate-y-0.5 group-hover/lien:translate-x-0.5 group-hover/lien:text-accent-strong"
                      />
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
