import { getContent } from "@/lib/content";
import Explorer from "./Explorer";
import { explorerPillars } from "./explorer-data";
import { Reveal } from "./motion";
import { Container, SectionHeading, TextLink } from "./ui";

// The service catalogue as an exploded map: the whole business first, then
// a layer, then a single service.
export default async function Services() {
  const [home, services] = await Promise.all([
    getContent("home"),
    getContent("services"),
  ]);

  const pillars = explorerPillars(services, "/");
  if (!pillars.length) return null;

  return (
    <section id="map" className="scroll-mt-20 border-t border-line py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={home.servicesEyebrow}
            title={home.servicesTitle}
            text={home.servicesText}
          >
            <TextLink href="/services">{home.servicesLink}</TextLink>
          </SectionHeading>
        </Reveal>

        <div className="mt-14 sm:mt-20">
          <Explorer pillars={pillars} allLabel="All services" />
        </div>
      </Container>
    </section>
  );
}
