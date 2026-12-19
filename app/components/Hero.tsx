import { getContent } from "@/lib/content";
import { contactHref } from "@/lib/content-schema";
import { ButtonLink, Container } from "./ui";

// Plain and direct: what we do, for whom, and the two next steps. The
// exploded map right below does the explaining.
export default async function Hero() {
  const [home, site] = await Promise.all([
    getContent("home"),
    getContent("settings"),
  ]);

  return (
    <section>
      <Container className="pb-20 pt-16 sm:pb-28 sm:pt-28">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 animate-fade-in">
          {home.heroBadge && (
            <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              {home.heroBadge}
            </p>
          )}
          {site.location && (
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
              {site.location}
            </p>
          )}
        </div>

        <h1 className="font-display mt-8 max-w-5xl animate-fade-up text-[2.75rem] text-balance [animation-delay:80ms] sm:text-7xl xl:text-[5.25rem]">
          {home.heroTitle}{" "}
          {home.heroHighlight && (
            <span className="text-muted">{home.heroHighlight}</span>
          )}
        </h1>

        <div className="mt-10 grid animate-fade-up gap-8 [animation-delay:160ms] md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <p className="max-w-xl text-lg leading-8 text-ink-soft">
            {home.heroText}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href={contactHref({ from: "/" })} arrow>
              {home.heroPrimaryCta}
            </ButtonLink>
            <ButtonLink href="#map" variant="secondary">
              {home.heroSecondaryCta}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
