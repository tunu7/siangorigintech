import { getContent } from "@/lib/content";
import { Reveal } from "./motion";
import ServiceAccordion from "./ServiceAccordion";
import { Container, SectionHeading, TextLink } from "./ui";

// Every service as a picture panel, straight under the hero.
export default async function Services() {
  const [home, services] = await Promise.all([
    getContent("home"),
    getContent("services"),
  ]);

  if (!services.categories.length) return null;

  return (
    <section id="map" className="scroll-mt-20 border-t border-line py-14 sm:py-16">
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

        <div className="mt-12 sm:mt-14">
          <ServiceAccordion services={services} from="/" first="intelligence" />
        </div>
      </Container>
    </section>
  );
}
