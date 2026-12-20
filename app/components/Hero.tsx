import { getContent } from "@/lib/content";
import { contactHref, servicesByPillar } from "@/lib/content-schema";
import HeroStack from "./HeroStack";
import { tone } from "./tones";
import { ButtonLink, Container } from "./ui";

// What we do and the two next steps, beside the layers of the business
// drawn as a stack. The map right below does the explaining.
export default async function Hero() {
  const [home, site, services] = await Promise.all([
    getContent("home"),
    getContent("settings"),
    getContent("services"),
  ]);

  const pillars = servicesByPillar(services).map((pillar) => ({
    key: pillar.key,
    title: pillar.title,
    icons: pillar.services.map((service) => service.icon),
  }));

  return (
    <section className="relative isolate overflow-hidden">
      {/* Colour wash behind the drawing. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [background:radial-gradient(40%_50%_at_78%_45%,rgb(200_242_122/0.45),transparent_70%),radial-gradient(35%_40%_at_92%_80%,rgb(255_209_102/0.35),transparent_70%),radial-gradient(30%_35%_at_65%_15%,rgb(11_77_44/0.12),transparent_70%)]"
      />

      <Container className="grid items-center gap-6 pb-16 pt-12 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 animate-fade-in">
            {home.heroBadge && (
              <p className="flex items-center gap-2.5 rounded-full border border-line-strong bg-white/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-ink-soft backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-brand-light/60" />
                  <span className="relative h-2 w-2 rounded-full bg-brand-light" />
                </span>
                {home.heroBadge}
              </p>
            )}
            {site.location && (
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                {site.location}
              </p>
            )}
          </div>

          <h1 className="font-display mt-8 animate-fade-up text-[2.75rem] text-balance [animation-delay:80ms] sm:text-7xl xl:text-[5rem]">
            {home.heroTitle}{" "}
            {home.heroHighlight && (
              <span className="bg-linear-to-r from-brand via-brand-light to-[#6fae2e] bg-clip-text text-transparent">
                {home.heroHighlight}
              </span>
            )}
          </h1>

          <p className="mt-8 max-w-xl animate-fade-up text-lg leading-8 text-ink-soft [animation-delay:160ms]">
            {home.heroText}
          </p>

          <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:220ms]">
            <ButtonLink href={contactHref({ from: "/" })} arrow>
              {home.heroPrimaryCta}
            </ButtonLink>
            <ButtonLink href="#map" variant="secondary">
              {home.heroSecondaryCta}
            </ButtonLink>
          </div>

          {pillars.length > 0 && (
            <ul className="mt-12 flex animate-fade-up flex-wrap gap-2 [animation-delay:280ms]">
              {pillars.map((pillar, index) => (
                <li
                  key={pillar.key}
                  className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm shadow-[0_0_0_1px_var(--color-line)]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: tone(index).bg, boxShadow: `0 0 0 1px ${tone(index).edge}` }}
                  />
                  {pillar.title}
                </li>
              ))}
            </ul>
          )}
        </div>

        {pillars.length > 0 && (
          <div className="order-first animate-fade-in [animation-delay:200ms] lg:order-none">
            <HeroStack pillars={pillars} />
          </div>
        )}
      </Container>
    </section>
  );
}
