/**
 * TwinsChat, notre messagerie : application web, appli Android (APK) et installateur Windows.
 * Les fichiers sont servis depuis public/telechargements (sources Windows : outils/twinschat-pc).
 * Données seules (aucun hook) : importables côté serveur. Le système du visiteur : src/hooks/usePlateforme.ts.
 */
export const TWINSCHAT_URL = "https://twinschat.ucan-mih.com/";

export const TWINSCHAT_FICHIERS = {
  android: { href: "/telechargements/TwinsChat.apk", fichier: "TwinsChat.apk", systeme: "Android" },
  windows: { href: "/telechargements/TwinsChat-Setup.exe", fichier: "TwinsChat-Setup.exe", systeme: "Windows" },
} as const;

/** « autre » : iPhone, Mac, Linux… aucun fichier à installer, on passe par l'application web. */
export type Plateforme = keyof typeof TWINSCHAT_FICHIERS | "autre";
