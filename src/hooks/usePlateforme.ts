import { useSyncExternalStore } from "react";
import type { Plateforme } from "@/lib/twinschat";

/* Hook à part : src/lib/twinschat.ts ne garde que des données, importables aussi côté serveur (pied de page). */

function detecter(): Plateforme {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (/Windows/i.test(ua)) return "windows";
  return "autre";
}
const sansAbonnement = () => () => {};

/** Système du visiteur : « autre » au rendu serveur, le vrai dans le navigateur (sans écart d'hydratation). */
export function usePlateforme(): Plateforme {
  return useSyncExternalStore(sansAbonnement, detecter, () => "autre" as const);
}
