import type { TechKey } from "./tech";

export type SkillGroup = { label: string; items: TechKey[] };

export type Twin = {
  slug: string;
  name: string;
  /** Rôle en une ligne, ex. « Développeur front-end & designer ». */
  role: string;
  /** Phrase d'accroche, en tête de la présentation (quand on touche la photo). */
  tagline: string;
  /** Parcours : le premier paragraphe s'affiche dans la présentation. */
  bio: string[];
  /** Ce qu'il fait concrètement sur un projet (jusqu'à 3 points), sous la présentation. */
  does: string[];
  /** Spécialités (clés de src/lib/tech.ts) : elles défilent sur la carte si `skills` est vide. */
  stack: TechKey[];
  /** Compétences rangées par catégorie : elles défilent en bas de la carte. */
  skills?: SkillGroup[];
  links: { linkedin?: string; github?: string; email?: string };
  /** Portrait détouré (chemin public) et ses dimensions. */
  image: { src: string; width: number; height: number };
  /** Couleur de la carte (fond, dessin, rôle, flèche). */
  accent: string;
};

/* Les deux profils de la section « À propos » (valeurs de départ ; modifiables depuis l'admin). */
export const TEAM: Twin[] = [
  {
    slug: "marco",
    name: "Marco",
    role: "Développeur front-end & designer",
    tagline: "Il dessine les interfaces et les fait vivre à l'écran.",
    bio: [
      "Marco s'occupe de tout ce que vous voyez : la maquette, l'interface, les animations. Son objectif : un site clair, rapide, agréable à utiliser, sur ordinateur comme sur téléphone.",
      "Il a commencé à coder avec son frère, et n'a jamais arrêté. Il aime les détails qui font la différence : une transition fluide, un bouton bien placé, une page qui s'affiche instantanément.",
    ],
    does: ["Maquettes et identité visuelle", "Interfaces web et mobiles", "Animations et performance"],
    stack: ["react", "nextjs", "tailwind", "typescript", "figma"],
    links: { linkedin: "#apropos", github: "#apropos" },
    image: { src: "/team/marco.webp", width: 1100, height: 1134 },
    accent: "#22c55e",
  },
  {
    slug: "loic",
    name: "Loïc",
    role: "Développeur fullstack · Workflow & DevOps",
    tagline: "Il automatise, connecte et sécurise ce qui tourne derrière.",
    bio: [
      "Loïc gère surtout le back-end, mais il sait aussi prendre en main le front-end. Sa spécialité : l'automatisation. Il conçoit les workflows qui font tourner une application ou une plateforme toute seule, et crée des bots pour assister vos utilisateurs.",
      "Côté infrastructure, il administre les serveurs, les déploie via SSH et sécurise les données. Il relie aussi vos outils entre eux grâce aux API, pour que chaque projet reste solide et facile à faire évoluer.",
    ],
    does: [
      "Automatisation de workflows et bots d'assistance",
      "Intégration d'API, back-end et front-end",
      "Serveurs, déploiement SSH et sécurité des données",
    ],
    stack: ["n8n", "laravel", "docker"],
    skills: [
      { label: "Front-end", items: ["html", "css", "javascript", "react", "nextjs", "tailwind", "uiux"] },
      { label: "Back-end & données", items: ["nodejs", "php", "laravel", "python", "django", "java", "postgresql", "mysql"] },
      { label: "DevOps & outils", items: ["git", "github", "docker", "cicd", "cloudflare", "n8n"] },
      { label: "Systèmes", items: ["debian", "ubuntu", "raspberrypi", "kali"] },
    ],
    links: { github: "https://github.com/" },
    image: { src: "/team/loic.webp", width: 1100, height: 1088 },
    accent: "#2dd4bf",
  },
];
