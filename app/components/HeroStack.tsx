import ServiceIcon from "./ServiceIcon";
import { tone } from "./tones";

// Decorative: the service layers as coloured plates that slowly pull apart
// and close up again. The interactive version is the map further down.
export default function HeroStack({
  pillars,
}: {
  pillars: { key: string; title: string; icons: string[] }[];
}) {
  const plate = 210;

  return (
    <div aria-hidden className="breathe relative mx-auto h-[300px] w-full max-w-[420px] sm:h-[440px]">
      <div className="absolute inset-0 origin-[50%_62%] scale-[0.72] sm:scale-100">
      <div
        className="absolute left-1/2 top-[62%]"
        style={{
          width: plate,
          height: plate,
          marginLeft: -plate / 2,
          marginTop: -plate / 2,
          transformStyle: "preserve-3d",
          transform: "rotateX(60deg) rotateZ(-45deg)",
        }}
      >
        {pillars.map((pillar, index) => {
          const t = tone(index);
          return (
            <div
              key={pillar.key}
              className="absolute inset-0"
              style={{
                transformStyle: "preserve-3d",
                transform: `translateZ(calc(${index} * var(--spread)))`,
              }}
            >
              <div
                className="absolute inset-4 rounded-3xl bg-ink/15 blur-xl"
                style={{ transform: "translateZ(-30px)" }}
              />
              <div
                className="absolute inset-0 rounded-3xl"
                style={{ background: t.edge, transform: "translateZ(-9px)" }}
              />
              <div
                className="absolute inset-0 grid grid-cols-2 gap-3 rounded-3xl p-5"
                style={{ background: t.bg, color: t.fg }}
              >
                {pillar.icons.slice(0, 4).map((icon, i) => (
                  <span
                    key={i}
                    className="flex items-center justify-center rounded-2xl border border-current/20 bg-white/10"
                  >
                    <ServiceIcon name={icon} size={30} className="rotate-45" />
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
}
