import {
  contactHref,
  serviceSlug,
  servicesByPillar,
  splitItems,
  type Sections,
} from "@/lib/content-schema";
import type { ExplorerPillar } from "./Explorer";

// Shapes the service catalogue for the exploded map. `from` is the page the
// map sits on, recorded with any enquiry started from it.
export function explorerPillars(
  services: Sections["services"],
  from: string
): ExplorerPillar[] {
  return servicesByPillar(services).map((pillar) => ({
    key: pillar.key,
    title: pillar.title || "More",
    question: pillar.question,
    description: pillar.description,
    services: pillar.services.map((service) => {
      const slug = serviceSlug(service.title);
      return {
        slug,
        title: service.title,
        icon: service.icon,
        summary: service.summary,
        description: service.description,
        items: splitItems(service.items),
        outcomes: splitItems(service.outcomes),
        contactHref: contactHref({ services: [slug], from }),
      };
    }),
  }));
}
