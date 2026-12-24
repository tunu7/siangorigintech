import { getContent } from "@/lib/content";
import { contactHref, serviceSlug } from "@/lib/content-schema";
import { Reveal } from "./motion";
import { tone } from "./tones";
import { ButtonLink, Container, SectionHeading } from "./ui";

// Automation, AI agents and agentic AI, then examples of work to hand over.
export default async function Agents() {
  const [home, services] = await Promise.all([
    getContent("home"),
    getContent("services"),
  ]);

  if (!home.levels.length && !home.useCases.length) return null;

  const automation = services.categories
    .filter((service) => service.pillar === "intelligence")
    .map((service) => serviceSlug(service.title));

  return (
    <section id="ai" className="scroll-mt-20 border-t border-line py-14 sm:py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={home.agentsEyebrow}
            title={home.agentsTitle}
            text={home.agentsText}
          />
        </Reveal>

        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {home.levels.map((level, index) => (
            <Reveal as="li" key={index} delay={index * 100}>
              <div
                className="h-full rounded-3xl p-7 sm:p-8"
                style={{ background: tone(index).soft }}
              >
                <p className="text-xs font-semibold tabular-nums text-brand">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="font-display mt-6 text-2xl sm:text-3xl">
                  {level.title}
                </h3>
                <p className="mt-3 leading-7 text-ink-soft">{level.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        {home.useCases.length > 0 && (
          <Reveal className="mt-16">
            <h3 className="text-xl font-semibold tracking-tight">
              {home.useCasesTitle}
            </h3>
            <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {home.useCases.map((item, index) => (
                <li key={index} className="border-t border-line-strong pt-5">
                  <h4 className="font-semibold">{item.title}</h4>
                  <p className="mt-2 leading-7 text-ink-soft">{item.description}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <div className="mt-12">
          <ButtonLink
            href={contactHref({ services: automation, from: "/" })}
            arrow
          >
            {home.agentsCta}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
