import { getContent } from "@/lib/content";
import { contactHref } from "@/lib/content-schema";
import { ButtonLink, Container } from "./ui";

// What we do and the two next steps. The service panels right below do the
// explaining.
export default async function Hero() {
  const [home, site] = await Promise.all([
    getContent("home"),
    getContent("settings"),
  ]);

  return (
    <section>
      <Container className="pb-10 pt-10 sm:pb-12 sm:pt-14">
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

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
            <h1 className="font-display animate-fade-up text-[2.75rem] text-balance [animation-delay:80ms] sm:text-6xl xl:text-7xl">
              {home.heroTitle}{" "}
              {home.heroHighlight && (
                <span className="bg-linear-to-r from-brand via-brand-light to-[#6fae2e] bg-clip-text text-transparent">
                  {home.heroHighlight}
                </span>
              )}
            </h1>

            <div>
              <p className="max-w-xl animate-fade-up text-lg leading-8 text-ink-soft [animation-delay:160ms]">
                {home.heroText}
              </p>

              <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:220ms]">
                <ButtonLink href={contactHref({ from: "/" })} arrow>
                  {home.heroPrimaryCta}
                </ButtonLink>
                <ButtonLink href="#map" variant="secondary">
                  {home.heroSecondaryCta}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
