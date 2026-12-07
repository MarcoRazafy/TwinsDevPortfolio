import { parseBackground } from "@/components/backgrounds/names";
import AboutSection from "@/components/about/AboutSection";
import ContactSection from "@/components/sections/ContactSection";
import FaqSection from "@/components/sections/FaqSection";
import ServicesSection from "@/components/sections/ServicesSection";
import SiteFooter from "@/components/sections/SiteFooter";
import SiteNav from "@/components/sections/SiteNav";
import SloganSection from "@/components/sections/SloganSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import TwinsChatFlottant from "@/components/sections/TwinsChatFlottant";
import PhoneStage from "@/components/phone/PhoneStage";
import ProjectsSection from "@/components/projects/ProjectsSection";
import StructuredData from "@/components/seo/StructuredData";
import PauseHorsEcran from "@/components/PauseHorsEcran";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function Home({ searchParams }: Props) {
  // ?bg=dispersion | beams | none : choisit l'arrière-plan affiché.
  // La promesse est résolue derrière un <Suspense> dans PhoneStage : la page reste prérendue.
  const background = searchParams.then(({ bg }) => parseBackground(bg));

  return (
    <main className="flex flex-1 flex-col">
      {/* Données structurées : qui nous sommes, nos services et nos réponses, pour Google et les IA */}
      <StructuredData />
      {/* Fluidité : les animations des sections hors écran sont mises en pause */}
      <PauseHorsEcran />
      {/* Titre principal de la page (lecteurs d'écran, moteurs de recherche) : l'accueil visible est le téléphone */}
      <h1 className="sr-only">
        TwinsDev — Développeurs web à Madagascar : sites vitrines, boutiques en ligne, applications et serveurs sur mesure
      </h1>
      {/* À l'arrivée : le téléphone seul. Les sections passées en enfants n'apparaissent qu'une fois allumé. */}
      <PhoneStage background={background}>
        <SiteNav />
        {/* TwinsChat : bulle fixe en bas à droite, qui se déploie au survol */}
        <TwinsChatFlottant />
        <SloganSection />
        <ProjectsSection />
        <ServicesSection />
        <AboutSection />
        <TestimonialsSection />
        <FaqSection />
        <ContactSection />
        <SiteFooter />
      </PhoneStage>
    </main>
  );
}
