import FaqLivre from "./FaqLivre";
import SectionHead from "./SectionHead";

/** Section « FAQ » : un livre ouvert, le sommaire à gauche et la réponse choisie à droite. */
export default function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-titre"
      className="relative scroll-mt-24 px-4 py-24 sm:px-8 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1180px]">
        <SectionHead
          id="faq-titre"
          title={
            <>
              Questions <span className="text-glow">fréquentes</span>
            </>
          }
        />
        <FaqLivre />
      </div>
    </section>
  );
}
