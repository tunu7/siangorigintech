import {
  contactHref,
  serviceSlug,
  servicesByPillar,
  splitItems,
  type Sections,
} from "@/lib/content-schema";
import ImageAccordion from "./ImageAccordion";
import ServiceArt, { ServiceSteps } from "./ServiceArt";

// The service catalogue as picture panels. `from` is the page it sits on,
// recorded with any enquiry started from it.
export default function ServiceAccordion({
  services,
  from,
  first,
}: {
  services: Sections["services"];
  from: string;
  // A pillar to show ahead of the rest. Colours stay with their pillar.
  first?: string;
}) {
  const groups = servicesByPillar(services)
    .map((pillar, index) => ({ ...pillar, index }))
    .sort((a, b) => Number(b.key === first) - Number(a.key === first));

  const items = groups.flatMap(({ index, ...pillar }) =>
    pillar.services.map((service) => {
      const slug = serviceSlug(service.title);
      return {
        key: slug,
        title: service.title,
        label: pillar.title,
        text: service.description || service.summary,
        tags: splitItems(service.items).slice(0, 3),
        media: <ServiceArt icon={service.icon} index={index} />,
        overlay: <ServiceSteps icon={service.icon} />,
        links: [
          { href: `/services/${slug}`, label: "Full details" },
          {
            href: contactHref({ services: [slug], from }),
            label: "Start this project",
          },
        ],
      };
    })
  );

  return <ImageAccordion items={items} />;
}
