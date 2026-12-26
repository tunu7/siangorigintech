import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import ContactCTA from "@/app/components/ContactCTA";
import ServiceArt, { ServiceSteps } from "@/app/components/ServiceArt";
import ServiceCard from "@/app/components/ServiceCard";
import ServiceIcon from "@/app/components/ServiceIcon";
import { Reveal } from "@/app/components/motion";
import { ButtonLink, Container, Eyebrow } from "@/app/components/ui";
import { getContent } from "@/lib/content";
import {
  contactHref,
  findService,
  serviceSlug,
  servicesByPillar,
  splitItems,
} from "@/lib/content-schema";
import { breadcrumbJsonLd, JsonLd, ORGANIZATION_ID, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

// Every service is prerendered; services added in the admin render on
// first visit. Admin saves revalidate the whole site.
export async function generateStaticParams() {
  const services = await getContent("services");
  return services.categories.map((service) => ({
    slug: serviceSlug(service.title),
  }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = findService(await getContent("services"), slug);

  if (!service) return { title: "Service not found" };

  return pageMetadata({
    title: service.title,
    description: [service.summary, service.description].filter(Boolean).join(" "),
    path: `/services/${slug}`,
  });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [services, home] = await Promise.all([
    getContent("services"),
    getContent("home"),
  ]);

  const service = findService(services, slug);
  if (!service) notFound();

  const pillars = servicesByPillar(services);
  const pillar = pillars.find((group) =>
    group.services.some((item) => item.title === service.title)
  );
  const related = (pillar?.services ?? []).filter(
    (item) => item.title !== service.title
  );
  const path = `/services/${slug}`;
  const included = splitItems(service.items);
  const outcomes = splitItems(service.outcomes);
  const startHref = contactHref({ services: [slug], from: path });

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Service",
              "@id": absoluteUrl(`${path}#service`),
              name: service.title,
              description: service.description || service.summary,
              url: absoluteUrl(path),
              serviceType: included,
              ...(pillar && { category: pillar.title }),
              provider: { "@id": ORGANIZATION_ID },
              areaServed: "Worldwide",
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `${service.title} services`,
                itemListElement: included.map((item) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: item },
                })),
              },
            },
            breadcrumbJsonLd([
              { name: "Services", path: "/services" },
              { name: service.title, path },
            ]),
          ],
        }}
      />

      {/* Header: where this service sits in the map, then what it is. */}
      <section className="border-b border-line">
        <Container className="grid gap-12 pb-16 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted animate-fade-in"
            >
              <Link href="/services" className="hover:text-ink">
                Services
              </Link>
              {pillar && (
                <>
                  <span aria-hidden>/</span>
                  <Link href={`/services#${pillar.key}`} className="hover:text-ink">
                    {pillar.title}
                  </Link>
                </>
              )}
              <span aria-hidden>/</span>
              <span className="text-ink">{service.title}</span>
            </nav>

            <span className="mt-10 flex h-12 w-12 animate-fade-up items-center justify-center rounded-2xl bg-brand text-white">
              <ServiceIcon name={service.icon} size={22} />
            </span>

            <h1 className="font-display mt-8 animate-fade-up text-5xl text-balance [animation-delay:80ms] sm:text-7xl">
              {service.title}
            </h1>
            {service.summary && (
              <p className="mt-4 animate-fade-up text-2xl font-medium tracking-tight text-muted [animation-delay:120ms]">
                {service.summary}
              </p>
            )}
            {service.description && (
              <p className="mt-8 max-w-xl animate-fade-up text-lg leading-8 text-ink-soft [animation-delay:160ms]">
                {service.description}
              </p>
            )}

            <div className="mt-10 flex animate-fade-up flex-wrap gap-3 [animation-delay:220ms]">
              <ButtonLink href={startHref} arrow>
                Start your {service.title} project
              </ButtonLink>
              <ButtonLink href="/services" variant="secondary">
                All services
              </ButtonLink>
            </div>
          </div>

          <div className="animate-fade-up space-y-4 self-end [animation-delay:260ms]">
          <div
            data-play
            className="relative aspect-square overflow-hidden rounded-3xl"
          >
            <ServiceArt
              icon={service.icon}
              index={pillar ? pillars.indexOf(pillar) : 0}
            />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <ServiceSteps icon={service.icon} />
            </div>
          </div>

          {outcomes.length > 0 && (
            <div className="rounded-3xl border border-line bg-white p-8">
              <Eyebrow>What you get</Eyebrow>
              <ul className="mt-6 space-y-4">
                {outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-3 leading-7">
                    <Check
                      size={16}
                      strokeWidth={2}
                      aria-hidden
                      className="mt-1.5 shrink-0 text-brand"
                    />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
          )}
          </div>
        </Container>
      </section>

      <Container>
        {included.length > 0 && (
          <section className="py-24 sm:py-28">
            <Reveal className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-end md:gap-12">
              <div>
                <Eyebrow>What&apos;s included</Eyebrow>
                <h2 className="font-display mt-5 text-4xl sm:text-5xl">
                  Everything under {service.title}.
                </h2>
              </div>
              <p className="max-w-xl text-lg leading-8 text-ink-soft">
                Take the full service or just the parts you need — every
                engagement is scoped to your goals and budget.
              </p>
            </Reveal>

            <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {included.map((item, index) => (
                <Reveal
                  as="li"
                  key={item}
                  delay={(index % 3) * 60}
                  className="flex items-baseline gap-5 border-t border-line-strong py-5"
                >
                  <span className="text-xs tabular-nums text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xl font-medium tracking-tight">{item}</span>
                </Reveal>
              ))}
            </ul>
          </section>
        )}

        {service.idealFor && (
          <Reveal className="grid gap-8 border-t border-line py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12 sm:py-24">
            <Eyebrow>Ideal for</Eyebrow>
            <p className="font-display text-3xl leading-[1.2] text-balance sm:text-4xl">
              {service.idealFor}
            </p>
          </Reveal>
        )}

        {home.steps.length > 0 && (
          <section className="border-t border-line py-20 sm:py-24">
            <Reveal>
              <Eyebrow>{home.processEyebrow}</Eyebrow>
              <h2 className="font-display mt-5 max-w-3xl text-4xl text-balance sm:text-5xl">
                {home.processTitle}
              </h2>
            </Reveal>
            <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {home.steps.map((step, index) => (
                <Reveal
                  as="li"
                  key={index}
                  delay={index * 80}
                  className="border-t border-line-strong pt-6"
                >
                  <span className="font-display text-5xl text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display mt-8 text-2xl">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">
                    {step.description}
                  </p>
                </Reveal>
              ))}
            </ol>
          </section>
        )}

        {related.length > 0 && pillar && (
          <section className="border-t border-line py-20 sm:py-24">
            <Reveal>
              <Eyebrow>More in {pillar.title}</Eyebrow>
              {pillar.question && (
                <h2 className="font-display mt-5 text-4xl sm:text-5xl">
                  {pillar.question}
                </h2>
              )}
            </Reveal>
            <ul className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal as="li" key={item.title} delay={(index % 3) * 80}>
                  <ServiceCard service={item} />
                </Reveal>
              ))}
            </ul>
          </section>
        )}
      </Container>

      <ContactCTA
        title={`Let's talk about ${service.title}.`}
        text={services.ctaText}
        services={[slug]}
        from={path}
      />
    </>
  );
}
