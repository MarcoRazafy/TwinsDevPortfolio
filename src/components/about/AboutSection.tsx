import { getTeam } from "@/lib/content/store";
import TeamSwitcher from "./TeamSwitcher";

/** Section « À propos » : les cartes de Marco et Loïc empilées, une seule devant à la fois (on peut glisser la carte). */
export default async function AboutSection() {
  const team = await getTeam();
  return (
    <section
      id="apropos"
      aria-labelledby="apropos-titre"
      className="relative scroll-mt-24 overflow-x-clip px-4 py-16 sm:px-8 lg:py-20"
    >

      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-10 lg:gap-12">
        <div className="mx-auto flex max-w-[680px] flex-col items-center gap-4 text-center">
          <h2
            id="apropos-titre"
            className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-balance"
          >
            L&apos;équipe derrière <span className="text-glow">vos projets</span>
          </h2>
        </div>

        <TeamSwitcher team={team} />
      </div>
    </section>
  );
}
