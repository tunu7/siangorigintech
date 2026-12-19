import { getContent } from "@/lib/content";
import { contactHref } from "@/lib/content-schema";
import { Reveal } from "./motion";
import { ButtonLink, Container } from "./ui";

export default async function ContactCTA({
  title,
  text,
  services,
  from,
}: {
  // Overrides the site-wide banner text, e.g. on the services page.
  title?: string;
  text?: string;
  // Service slugs to preselect on the contact form, and the page the
  // visitor is on, recorded with their enquiry.
  services?: string[];
  from?: string;
} = {}) {
  const site = await getContent("settings");

  return (
    <section className="border-t border-line">
      <Container>
        <Reveal className="grid gap-10 py-24 sm:py-32 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end md:gap-16">
          <h2 className="font-display text-5xl text-balance sm:text-6xl">
            {title || site.ctaTitle}
          </h2>
          <div>
            {(text || site.ctaText) && (
              <p className="text-lg leading-8 text-ink-soft">
                {text || site.ctaText}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink href={contactHref({ services, from })} arrow>
                {site.ctaButton}
              </ButtonLink>
              <a
                href={`mailto:${site.contactEmail}`}
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                {site.contactEmail}
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
