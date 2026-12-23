import FaqAccordeon from "./FaqAccordeon";
import SectionHead from "./SectionHead";

/** Section « FAQ » : les questions fréquentes en accordéon. */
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
        <FaqAccordeon />
      </div>
    </section>
  );
}
