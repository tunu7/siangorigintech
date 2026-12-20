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
    <section className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand text-white sm:rounded-[2.5rem]">
        {/* Lime and sun glows, the layer colours. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 [background:radial-gradient(45%_70%_at_95%_100%,rgb(200_242_122/0.45),transparent_70%),radial-gradient(30%_50%_at_75%_0%,rgb(255_209_102/0.3),transparent_70%)]"
        />
      <Container>
        <Reveal className="grid gap-10 py-24 sm:py-32 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end md:gap-16">
          <h2 className="font-display text-5xl text-balance sm:text-6xl">
            {title || site.ctaTitle}
          </h2>
          <div>
            {(text || site.ctaText) && (
              <p className="text-lg leading-8 text-white/75">
                {text || site.ctaText}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink href={contactHref({ services, from })} variant="lime" arrow>
                {site.ctaButton}
              </ButtonLink>
              <a
                href={`mailto:${site.contactEmail}`}
                className="text-sm text-white/70 transition-colors hover:text-white"
              >
                {site.contactEmail}
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
      </div>
    </section>
  );
}
