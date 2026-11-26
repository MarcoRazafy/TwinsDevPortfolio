import type { NextConfig } from "next";

/* En-têtes de sécurité envoyés sur toutes les pages. HSTS n'y est pas : nginx l'envoie déjà.
   Le site n'utilise ni caméra, ni micro, ni position, d'où leur blocage. L'affichage dans un cadre (iframe) n'est
   permis que depuis le site lui-même. */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  // Image Docker légère : seul le serveur autonome et les fichiers utilisés partent en production.
  output: "standalone",
  // N'annonce pas « X-Powered-By: Next.js » dans chaque réponse.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Envoi d'images depuis l'administration : visuel + 4 images de galerie par enregistrement, 5 Mo chacune
    serverActions: { bodySizeLimit: "26mb" },
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
