import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { findService, serviceSlug, servicesByPillar } from "@/lib/content-schema";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Service by Siang Origin Technologies";

// Prerendered with the service pages; admin saves revalidate the site.
export async function generateStaticParams() {
  const services = await getContent("services");
  return services.categories.map((service) => ({
    slug: serviceSlug(service.title),
  }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const services = await getContent("services");
  const service = findService(services, (await params).slug);
  if (!service) notFound();

  // Highlights the service's own layer in the stack.
  const layer = servicesByPillar(services).findIndex((pillar) =>
    pillar.services.some((item) => item.title === service.title)
  );

  return ogImage({
    eyebrow: `Services · ${service.summary}`,
    title: service.title,
    layer: layer >= 0 ? layer : undefined,
  });
}
