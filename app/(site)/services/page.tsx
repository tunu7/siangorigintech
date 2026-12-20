import type { Metadata } from "next";
import ContactCTA from "@/app/components/ContactCTA";
import ServiceCard from "@/app/components/ServiceCard";
import { Reveal } from "@/app/components/motion";
import Explorer from "@/app/components/Explorer";
import { explorerPillars } from "@/app/components/explorer-data";
import { tone } from "@/app/components/tones";
import { Container, Eyebrow, PageHeader } from "@/app/components/ui";
import { getContent } from "@/lib/content";
import { serviceSlug, servicesByPillar } from "@/lib/content-schema";
import { JsonLd, ORGANIZATION_ID, pageMetadata, webPageJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const services = await getContent("services");
  return pageMetadata({
    title: "Services",
    description: services.metaDescription,
    path: "/services",
  });
}

// Avoids a lone card on the last row: four services sit in one row.
const columns = (count: number) =>
  count === 4 ? "lg:grid-cols-4" : count <= 2 ? "" : "lg:grid-cols-3";

export default async function ServicesPage() {
  const services = await getContent("services");
  const pillars = servicesByPillar(services);

  const page = webPageJsonLd({
    type: "CollectionPage",
    name: services.title,
    description: services.metaDescription,
    path: "/services",
    breadcrumb: [{ name: "Services", path: "/services" }],
  });

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            ...page["@graph"],
            {
              "@type": "OfferCatalog",
              name: services.title,
              url: absoluteUrl("/services"),
              itemListElement: pillars.map((pillar) => ({
                "@type": "OfferCatalog",
                name: pillar.title,
                itemListElement: pillar.services.map((service) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    "@id": absoluteUrl(`/services/${serviceSlug(service.title)}#service`),
                    name: service.title,
                    url: absoluteUrl(`/services/${serviceSlug(service.title)}`),
                    provider: { "@id": ORGANIZATION_ID },
                  },
                })),
              })),
            },
          ],
        }}
      />

      <PageHeader
        eyebrow={services.eyebrow}
        title={services.title}
        description={services.intro}
      />

      <Container>
        <section className="py-20 sm:py-28">
          <Explorer
            pillars={explorerPillars(services, "/services")}
            allLabel="All services"
          />
        </section>

        {/* The full index, for scanning and for search engines. */}
        {pillars.map((pillar, index) => (
          <section
            key={pillar.key}
            id={pillar.key}
            className="scroll-mt-24 border-t border-line py-16 sm:py-20"
          >
            <Reveal className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12">
              <div>
                <Eyebrow index={index + 1}>{pillar.question}</Eyebrow>
                <h2 className="font-display mt-4 flex items-center gap-4 text-4xl sm:text-5xl">
                  <span
                    aria-hidden
                    className="h-8 w-8 shrink-0 rotate-45 rounded-lg sm:h-10 sm:w-10"
                    style={{
                      background: tone(index).bg,
                      boxShadow: `4px 4px 0 ${tone(index).edge}`,
                    }}
                  />
                  {pillar.title}
                </h2>
              </div>
              {pillar.description && (
                <p className="max-w-2xl text-lg leading-8 text-ink-soft md:pt-8">
                  {pillar.description}
                </p>
              )}
            </Reveal>

            <ul
              className={`mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 ${columns(pillar.services.length)}`}
            >
              {pillar.services.map((service, i) => (
                <Reveal as="li" key={service.title} delay={(i % 3) * 80}>
                  <ServiceCard service={service} detailed />
                </Reveal>
              ))}
            </ul>
          </section>
        ))}
      </Container>

      <ContactCTA
        title={services.ctaTitle}
        text={services.ctaText}
        from="/services"
      />
    </>
  );
}
