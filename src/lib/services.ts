import type { LucideIcon } from "lucide-react";
import {
  AppWindow,
  Bot,
  Boxes,
  Building2,
  CreditCard,
  Globe,
  Layers,
  MonitorSmartphone,
  PenTool,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Terminal,
  Video,
  Webhook,
  Workflow,
} from "lucide-react";

export type Service = {
  slug: string;
  icon: LucideIcon;
  title: string;
  /** À qui ça sert, en une phrase. */
  pitch: string;
  /** Ce qui est inclus, 3 points. */
  includes: string[];
  /** Mention tarifaire, ex. « Sur devis » ou « À partir de 900 € ». */
  pricing: string;
  accent: string;
};

/* Ce qu'on fait. Adapte les textes et, si tu as des prix de départ, indique-les : ça rassure et ça filtre. */
export const SERVICES: Service[] = [
  {
    slug: "sites-web",
    icon: Globe,
    title: "Sites web",
    pitch: "Site vitrine, boutique en ligne ou page de lancement : rapide, adapté au mobile et bien référencé.",
    includes: ["Design sur mesure", "Adapté au mobile", "Référencement (SEO)"],
    pricing: "Sur devis",
    accent: "#22c55e",
  },
  {
    slug: "plateformes",
    icon: Layers,
    title: "Plateformes",
    pitch: "Espaces membres, portails clients, places de marché : des outils en ligne où vos utilisateurs se connectent.",
    includes: ["Comptes et rôles", "Espace d'administration", "Tableaux de bord"],
    pricing: "Sur devis",
    accent: "#34d399",
  },
  {
    slug: "applications",
    icon: Smartphone,
    title: "Applications web & mobile",
    pitch: "Une application sur mesure pour votre équipe ou vos clients, dans le navigateur ou sur téléphone.",
    includes: ["Interface sur mesure", "Base de données et API", "Notifications"],
    pricing: "Sur devis",
    accent: "#2dd4bf",
  },
  {
    slug: "serveurs-vps",
    icon: Terminal,
    title: "Configuration de serveurs",
    pitch: "Installation et configuration de votre serveur via SSH : sécurisé, optimisé, prêt pour la production.",
    includes: ["Accès SSH sécurisé", "Pare-feu et certificats SSL", "Déploiement de vos applications"],
    pricing: "Sur devis",
    accent: "#4ade80",
  },
  {
    slug: "hebergement",
    icon: Server,
    title: "Hébergement",
    pitch: "On met en ligne et on héberge votre site ou votre application, sauvegardés et surveillés.",
    includes: ["Mise en ligne", "Sauvegardes automatiques", "Surveillance et mises à jour"],
    pricing: "Forfait mensuel",
    accent: "#5eead4",
  },
];

/** `text` : résumé court (assistant, llms.txt) ; `definition` : deux phrases, affichées au clic sur l'icône. */
export type Specialty = { icon: LucideIcon; title: string; text: string; definition: string };

/* Nos spécialités : savoir-faire précis, en complément des services. */
export const SPECIALTIES: Specialty[] = [
  {
    icon: Webhook,
    title: "API & intégrations",
    text: "Relier vos outils entre eux : API REST, webhooks, services tiers.",
    definition:
      "Une API est une porte d'entrée qui permet à deux logiciels d'échanger des données automatiquement. Nous relions votre site à vos outils (paiement, CRM, messagerie, services tiers) pour que tout se synchronise sans ressaisie.",
  },
  {
    icon: CreditCard,
    title: "Paiement en ligne",
    text: "Stripe et autres solutions : paiements, abonnements, factures.",
    definition:
      "Le paiement en ligne permet à vos clients de régler directement sur votre site, en toute sécurité. Nous intégrons Stripe ou d'autres solutions pour les achats, les abonnements et les factures automatiques.",
  },
  {
    icon: Workflow,
    title: "Automatisation",
    text: "Workflows n8n, bots et tâches répétitives qui tournent toutes seules.",
    definition:
      "L'automatisation confie à des programmes les tâches répétitives que vous faites à la main chaque jour. Avec des workflows n8n ou des bots, relances, rapports et transferts de données se font tout seuls.",
  },
  {
    icon: Building2,
    title: "ERP & CRM",
    text: "Clients, ventes, stocks : outils sur mesure ou intégration de l'existant.",
    definition:
      "Un ERP gère le fonctionnement interne de l'entreprise (ventes, stocks, factures) et un CRM suit la relation avec vos clients. Nous créons ces outils sur mesure ou adaptons ceux que vous utilisez déjà.",
  },
  {
    icon: Boxes,
    title: "SaaS",
    text: "Concevoir et lancer votre logiciel en ligne, vendu par abonnement.",
    definition:
      "Un SaaS est un logiciel utilisé directement dans le navigateur, sans installation, et vendu par abonnement. Nous le concevons de A à Z : comptes utilisateurs, paiements, tableau de bord et mise en ligne.",
  },
  {
    icon: Search,
    title: "Indexation",
    text: "Votre site trouvable sur Google : structure, mots-clés, données enrichies et suivi des positions.",
    definition:
      "L'indexation, c'est faire en sorte que Google trouve, comprenne et affiche votre site dans ses résultats. Nous soignons la structure, les mots-clés et les données enrichies, puis nous suivons vos positions.",
  },
  {
    icon: ShieldCheck,
    title: "Sécurisation",
    text: "HTTPS, pare-feu, accès limités, mots de passe chiffrés, sauvegardes et mises à jour suivies.",
    definition:
      "La sécurisation protège votre site, vos données et celles de vos clients contre les attaques et les pertes. HTTPS, pare-feu, accès limités, mots de passe chiffrés et sauvegardes régulières en font partie.",
  },
  {
    icon: MonitorSmartphone,
    title: "Responsive",
    text: "Le même site, net et agréable sur téléphone, tablette et ordinateur, sans rien perdre au passage.",
    definition:
      "Un site responsive s'adapte automatiquement à la taille de l'écran : téléphone, tablette ou ordinateur. Textes, images et boutons restent lisibles et faciles à utiliser partout.",
  },
  {
    icon: Video,
    title: "WebRTC",
    text: "Appels audio et vidéo, partage d'écran et messages en direct dans le navigateur, sans rien installer.",
    definition:
      "WebRTC est une technologie qui permet de passer des appels audio et vidéo directement dans le navigateur, sans rien installer. Nous l'utilisons pour les visios, le partage d'écran et la messagerie en direct.",
  },
  {
    icon: PenTool,
    title: "Web design",
    text: "L'apparence de votre site : maquettes, couleurs, typographies et parcours pensés pour vos visiteurs.",
    definition:
      "Le web design, c'est la conception visuelle de votre site : la mise en page, les couleurs, les typographies et le parcours de vos visiteurs. Nous dessinons les maquettes sur Figma et les validons avec vous avant de développer.",
  },
  {
    icon: AppWindow,
    title: "PWA",
    text: "Votre site s'installe sur le téléphone comme une application et fonctionne même hors connexion.",
    definition:
      "Une PWA (application web progressive) est un site qui s'installe sur l'écran d'accueil comme une vraie application. Elle s'ouvre en plein écran, se charge vite, envoie des notifications et reste utilisable sans connexion.",
  },
  {
    icon: Bot,
    title: "Intégration IA",
    text: "Un assistant, un chatbot ou une génération de texte branchés sur vos propres données.",
    definition:
      "L'intégration IA ajoute l'intelligence artificielle à votre site ou à vos outils : un assistant qui répond à vos clients, un résumé automatique, une aide à la rédaction. Nous la connectons à vos propres contenus pour des réponses justes.",
  },
];

export type Step = { title: string; text: string };

/* Déroulé d'un projet, dans l'ordre. */
export const STEPS: Step[] = [
  {
    title: "Échange",
    text: "Vous nous donnez les détails de votre projet, sur TwinsChat : vos objectifs, vos besoins et vos contraintes.",
  },
  {
    title: "Analyse et plan",
    text: "On étudie votre demande et on choisit les bonnes solutions techniques. Vous recevez un plan clair, avec les étapes, les délais et le devis.",
  },
  { title: "Exécution", text: "On développe votre projet, étape par étape, en suivant le plan validé ensemble." },
  { title: "Reporting", text: "On vous montre le projet au fur et à mesure, pour que vous puissiez réagir et ajuster." },
  { title: "Livraison", text: "On met en ligne, on vérifie que tout fonctionne et on vous remet les accès." },
];
