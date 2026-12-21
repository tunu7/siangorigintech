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
      <g transform="translate(69 4) scale(0.77)">
        <Scene t={t} />
      </g>
    </svg>
  );
}

type SceneProps = { t: Tone };

const PAPER = "#fafaf9";
const INK = "#18181b";

// Mobile apps: a phone with an app grid.
function Phone({ t }: SceneProps) {
  return (
    <g transform="rotate(-8 300 230)">
      <rect x="208" y="54" width="184" height="362" rx="34" fill={INK} />
      <rect x="218" y="64" width="164" height="342" rx="26" fill={PAPER} />
      <rect x="268" y="74" width="64" height="16" rx="8" fill={INK} />
      <rect x="234" y="108" width="132" height="84" rx="16" fill={t.edge} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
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
      <rect x="234" y="362" width="132" height="28" rx="14" fill={INK} />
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
      <rect x="146" y="166" width="308" height="96" rx="12" fill={t.bg} />
      <rect x="166" y="190" width="150" height="14" rx="7" fill={t.fg} />
      <rect x="166" y="216" width="100" height="10" rx="5" fill={t.fg} opacity="0.6" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={146 + i * 106} y="278" width="96" height="56" rx="10" fill="#f1f1ef" />
          <rect x={146 + i * 106} y="346" width="70" height="10" rx="5" fill="#dededb" />
        </g>
      ))}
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
            d={`M ${386 + r * 0.3} ${220 - r} q ${r * 0.7} ${r} 0 ${r * 2}`}
            fill="none"
            stroke={t.fg}
            strokeWidth="10"
            strokeLinecap="round"
            opacity={1 - r / 160}
          />
        ))}
      </g>
      <circle cx="224" cy="104" r="30" fill={t.edge} />
      <circle cx="396" cy="356" r="22" fill={PAPER} />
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
      ].map((e) => (
        <g key={e.y} transform={`rotate(${e.r} ${e.x + 95} ${e.y + 60})`}>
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
      ))}
      <rect x="344" y="66" width="110" height="62" rx="28" fill={INK} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={375 + i * 24} cy="97" r="7" fill={PAPER} />
      ))}
    </g>
  );
}

// AI agents: an assistant mid-conversation.
function Agent({ t }: SceneProps) {
  return (
    <g>
      <rect x="294" y="68" width="12" height="44" fill={INK} />
      <circle cx="300" cy="62" r="16" fill={t.edge} />
      <rect x="184" y="108" width="232" height="180" rx="54" fill={PAPER} />
      <rect x="214" y="150" width="172" height="86" rx="43" fill={INK} />
      <circle cx="262" cy="193" r="15" fill={t.bg} />
      <circle cx="338" cy="193" r="15" fill={t.bg} />
      <rect x="264" y="254" width="72" height="12" rx="6" fill={t.edge} />
      <rect x="128" y="316" width="220" height="50" rx="25" fill={t.edge} />
      <rect x="152" y="336" width="150" height="10" rx="5" fill={PAPER} />
      <rect x="256" y="380" width="216" height="50" rx="25" fill={PAPER} />
      <rect x="282" y="400" width="140" height="10" rx="5" fill={INK} opacity="0.35" />
    </g>
  );
}

// Workflow automation: connected steps.
function Flow({ t }: SceneProps) {
  return (
    <g>
      <path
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
        <g key={i}>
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
        <circle key={r} cx="300" cy="220" r={r} opacity={1 - r / 200} />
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
