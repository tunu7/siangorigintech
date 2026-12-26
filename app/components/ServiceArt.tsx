import { tone, type Tone } from "./tones";

// Original artwork for the service panels, one scene per service icon. The
// subject sits centre-top so it survives the narrow crop and leaves the
// bottom free for text.
export default function ServiceArt({
  icon,
  index,
}: {
  icon: string;
  index: number;
}) {
  const t = tone(index);
  const Scene = SCENES[icon] ?? Rings;

  return (
    <svg
      viewBox="0 0 600 600"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden
      focusable="false"
    >
      <rect width="600" height="600" fill={t.bg} />
      <circle cx="470" cy="90" r="210" fill="#fff" opacity="0.12" />
      <circle cx="80" cy="470" r="250" fill={t.edge} opacity="0.45" />
      <g transform="translate(114 46) scale(0.62)">
        <Scene t={t} />
      </g>
    </svg>
  );
}

type SceneProps = { t: Tone };

// Seconds into the loop at which a part starts moving. The motion itself is
// in globals.css and only runs inside a `data-play` element.
const at = (seconds: number) => ({ animationDelay: `${seconds}s` });

// What each picture is showing, in three steps.
const STEPS: Record<string, string[]> = {
  code: ["Design", "Build", "On their phone"],
  monitor: ["Visitor arrives", "Explores", "Enquires"],
  megaphone: ["Campaign", "Reach", "Leads"],
  cart: ["Your list", "Send", "Replies"],
  bot: ["Customer asks", "AI thinks", "Answered"],
  trending: ["Something happens", "Tools connect", "Done for you"],
};

export function ServiceSteps({ icon }: { icon: string }) {
  const steps = STEPS[icon];
  if (!steps) return null;

  return (
    <ol className="flex flex-wrap gap-1.5 text-xs font-medium">
      {steps.map((step, i) => (
        <li
          key={step}
          className="art-step flex items-center gap-1.5 rounded-full bg-black/55 py-1 pr-3 pl-1 text-white"
          style={at(i * 2)}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] text-ink">
            {i + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

const PAPER = "#fafaf9";
const INK = "#18181b";

// Mobile apps: a phone with an app grid.
function Phone({ t }: SceneProps) {
  return (
    <g transform="rotate(-8 300 230)">
      <rect x="208" y="54" width="184" height="362" rx="34" fill={INK} />
      <rect x="218" y="64" width="164" height="342" rx="26" fill={PAPER} />
      <rect x="268" y="74" width="64" height="16" rx="8" fill={INK} />
      <rect className="art-pop" x="234" y="108" width="132" height="84" rx="16" fill={t.edge} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          className="art-pop"
          style={at(0.4 + i * 0.25)}
          x={234 + (i % 3) * 48}
          y={208 + Math.floor(i / 3) * 48}
          width="36"
          height="36"
          rx="10"
          fill={i % 2 ? t.edge : t.bg}
        />
      ))}
      <rect x="234" y="312" width="132" height="12" rx="6" fill="#dededb" />
      <rect x="234" y="334" width="92" height="12" rx="6" fill="#dededb" />
      <rect className="art-press" style={at(3)} x="234" y="362" width="132" height="28" rx="14" fill={INK} />
    </g>
  );
}

// Websites: a browser window laid over a second one.
function Browser({ t }: SceneProps) {
  return (
    <g>
      <rect x="164" y="76" width="310" height="230" rx="18" fill={t.edge} />
      <rect x="126" y="116" width="348" height="264" rx="18" fill={PAPER} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={150 + i * 18} cy="140" r="5" fill="#dededb" />
      ))}
      <rect className="art-rise" x="146" y="166" width="308" height="96" rx="12" fill={t.bg} />
      <rect className="art-grow" style={at(0.5)} x="166" y="190" width="150" height="14" rx="7" fill={t.fg} />
      <rect className="art-grow" style={at(0.8)} x="166" y="216" width="100" height="10" rx="5" fill={t.fg} opacity="0.6" />
      {[0, 1, 2].map((i) => (
        <g key={i} className="art-rise" style={at(1.2 + i * 0.3)}>
          <rect x={146 + i * 106} y="278" width="96" height="56" rx="10" fill="#f1f1ef" />
          <rect x={146 + i * 106} y="346" width="70" height="10" rx="5" fill="#dededb" />
        </g>
      ))}
      <g className="art-cursor" style={at(2)}>
        <path d="M300 300 L300 340 L311 330 L319 348 L329 343 L321 326 L336 325 Z" fill={INK} stroke={PAPER} strokeWidth="4" strokeLinejoin="round" />
      </g>
    </g>
  );
}

// Marketing: a megaphone sending out waves and reactions.
function Broadcast({ t }: SceneProps) {
  return (
    <g>
      <g transform="rotate(-12 290 220)">
        <path d="M208 190 L352 112 L352 328 L208 250 Z" fill={PAPER} />
        <rect x="166" y="186" width="54" height="68" rx="16" fill={INK} />
        <rect x="346" y="104" width="24" height="232" rx="12" fill={INK} />
        <path d="M222 252 L250 252 L270 330 L242 336 Z" fill={INK} />
        {[34, 66, 98].map((r) => (
          <path
            key={r}
            className="art-wave"
            style={at(r / 100)}
            d={`M ${386 + r * 0.3} ${220 - r} q ${r * 0.7} ${r} 0 ${r * 2}`}
            fill="none"
            stroke={t.fg}
            strokeWidth="10"
            strokeLinecap="round"
            opacity={1 - r / 160}
          />
        ))}
      </g>
      <circle className="art-float" cx="224" cy="104" r="30" fill={t.edge} />
      <circle className="art-float" style={at(1.5)} cx="396" cy="356" r="22" fill={PAPER} />
      {[
        { x: 440, y: 130, delay: 1 },
        { x: 468, y: 280, delay: 2.2 },
        { x: 300, y: 64, delay: 3.4 },
      ].map((heart) => (
        <path
          key={heart.delay}
          className="art-pop"
          style={at(heart.delay)}
          d={`M ${heart.x} ${heart.y} c -10 -18 -34 -6 -20 12 l 20 18 l 20 -18 c 14 -18 -10 -30 -20 -12 Z`}
          fill={PAPER}
        />
      ))}
    </g>
  );
}

// Bulk messaging: envelopes and chat bubbles in flight.
function Messages({ t }: SceneProps) {
  return (
    <g>
      {[
        { x: 140, y: 82, r: -10 },
        { x: 268, y: 164, r: 6 },
        { x: 150, y: 260, r: -4 },
      ].map((e, n) => (
        <g key={e.y} className="art-fly" style={at(n * 0.6)}>
        <g transform={`rotate(${e.r} ${e.x + 95} ${e.y + 60})`}>
          <rect x={e.x} y={e.y} width="190" height="124" rx="16" fill={PAPER} />
          <path
            d={`M ${e.x + 14} ${e.y + 16} L ${e.x + 95} ${e.y + 70} L ${e.x + 176} ${e.y + 16}`}
            fill="none"
            stroke={t.edge}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        </g>
      ))}
      <g className="art-pop" style={at(2.4)}>
        <rect x="344" y="66" width="110" height="62" rx="28" fill={INK} />
        {[0, 1, 2].map((i) => (
          <circle key={i} className="art-dot" style={at(i * 0.15)} cx={375 + i * 24} cy="97" r="7" fill={PAPER} />
        ))}
      </g>
    </g>
  );
}

// AI agents: an assistant mid-conversation.
function Agent({ t }: SceneProps) {
  return (
    <g>
      <rect x="294" y="68" width="12" height="44" fill={INK} />
      <circle className="art-pulse" cx="300" cy="62" r="16" fill={t.edge} />
      <rect x="184" y="108" width="232" height="180" rx="54" fill={PAPER} />
      <rect x="214" y="150" width="172" height="86" rx="43" fill={INK} />
      <circle className="art-blink" cx="262" cy="193" r="15" fill={t.bg} />
      <circle className="art-blink" cx="338" cy="193" r="15" fill={t.bg} />
      <rect x="264" y="254" width="72" height="12" rx="6" fill={t.edge} />
      <g className="art-rise" style={at(0.3)}>
        <rect x="128" y="316" width="220" height="50" rx="25" fill={t.edge} />
        <rect x="152" y="336" width="150" height="10" rx="5" fill={PAPER} />
      </g>
      <g className="art-rise" style={at(2.4)}>
        <rect x="256" y="380" width="216" height="50" rx="25" fill={PAPER} />
        <rect className="art-grow" style={at(2.8)} x="282" y="400" width="140" height="10" rx="5" fill={INK} opacity="0.35" />
      </g>
    </g>
  );
}

// Workflow automation: connected steps.
function Flow({ t }: SceneProps) {
  return (
    <g>
      <path
        className="art-flow"
        d="M200 126 H330 Q390 126 390 186 V220 M390 220 Q390 270 330 270 H270 Q210 270 210 320 V350 M210 350 H390"
        fill="none"
        stroke={t.fg}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray="2 22"
      />
      {[
        { x: 158, y: 84, fill: PAPER },
        { x: 348, y: 178, fill: INK },
        { x: 168, y: 308, fill: t.edge },
        { x: 348, y: 308, fill: PAPER },
      ].map((node, i) => (
        <g key={i} className="art-light" style={at(i * 1.4)}>
          <rect x={node.x} y={node.y} width="84" height="84" rx="22" fill={node.fill} />
          <circle
            cx={node.x + 42}
            cy={node.y + 42}
            r="17"
            fill="none"
            stroke={node.fill === PAPER ? t.edge : PAPER}
            strokeWidth="9"
          />
        </g>
      ))}
    </g>
  );
}

// Any other icon.
function Rings({ t }: SceneProps) {
  return (
    <g fill="none" stroke={t.fg} strokeWidth="14">
      {[50, 100, 150].map((r) => (
        <circle key={r} className="art-wave" style={at(r / 100)} cx="300" cy="220" r={r} opacity={1 - r / 200} />
      ))}
    </g>
  );
}

const SCENES: Record<string, (props: SceneProps) => React.ReactElement> = {
  code: Phone,
  monitor: Browser,
  megaphone: Broadcast,
  cart: Messages,
  bot: Agent,
  trending: Flow,
};
