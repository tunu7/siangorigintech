import { getContent } from "@/lib/content";
import { Reveal } from "./motion";
import { tone } from "./tones";
import { Container, SectionHeading } from "./ui";

// The steps as one connected line, each a numbered stop.
export default async function Process() {
  const home = await getContent("home");

  if (!home.steps.length) return null;

  return (
    <section className="border-t border-line py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading eyebrow={home.processEyebrow} title={home.processTitle} />
        </Reveal>

        <ol className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <span
            aria-hidden
            className="absolute left-0 right-0 top-4 hidden h-px bg-line-strong lg:block"
          />
          {home.steps.map((step, index) => (
            <Reveal as="li" key={index} delay={index * 100} className="relative">
              <span
                className="relative flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold tabular-nums ring-4 ring-paper"
                style={{
                  background: index === home.steps.length - 1 ? "var(--color-ink)" : tone(index).bg,
                  color: index === home.steps.length - 1 ? "white" : tone(index).fg,
                }}
              >
                {index + 1}
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 leading-7 text-ink-soft">{step.description}</p>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}
