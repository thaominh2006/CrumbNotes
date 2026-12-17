import type { ReactNode } from "react";

export type CakeVariant =
  | "layer"
  | "cupcake"
  | "tart"
  | "loaf"
  | "cookies"
  | "pudding";

const VARIANTS: CakeVariant[] = [
  "layer",
  "cupcake",
  "tart",
  "loaf",
  "cookies",
  "pudding",
];

const TONES = [
  { bg: "var(--tone-rose)", ink: "var(--tone-rose-ink)" },
  { bg: "var(--tone-butter)", ink: "var(--tone-butter-ink)" },
  { bg: "var(--tone-mint)", ink: "var(--tone-mint-ink)" },
  { bg: "var(--tone-cocoa)", ink: "var(--tone-cocoa-ink)" },
] as const;

function hashSeed(seed: string): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function removeAccents(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

/**
 * Chọn kiểu minh họa dựa trên từ khóa trong tên món, nếu không khớp thì chọn ổn định theo mã băm.
 */
export function pickCakeVariant(title: string): CakeVariant {
  const text = removeAccents(title);
  if (/quy|cookie|biscuit|bich quy/.test(text)) return "cookies";
  if (/panna|pudding|flan|tiramisu|mousse|kem trung|caramel|cheesecake/.test(text))
    return "pudding";
  if (/tart|tartlet|pie|banh nhan/.test(text)) return "tart";
  if (/cupcake|muffin|bong lan chen|banh cup/.test(text)) return "cupcake";
  if (/mi |bread|baguette|toast|sandwich|banh mi/.test(`${text} `)) return "loaf";
  return VARIANTS[hashSeed(text) % VARIANTS.length];
}

interface CakeIllustrationProps {
  title: string;
  className?: string;
  variant?: CakeVariant;
}

function Sprinkles({ ink }: { ink: string }) {
  const dots = [
    [40, 50, 5],
    [92, 30, 3],
    [330, 44, 4],
    [366, 96, 3],
    [58, 120, 3],
    [350, 170, 5],
    [26, 190, 4],
    [210, 26, 3],
  ];
  return (
    <g opacity="0.35" fill={ink}>
      {dots.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
      ))}
    </g>
  );
}

function Plate() {
  return (
    <g>
      <ellipse cx="200" cy="214" rx="132" ry="17" fill="rgba(60,35,20,0.14)" />
      <ellipse cx="200" cy="205" rx="122" ry="14" fill="var(--art-plate)" />
      <ellipse cx="200" cy="203" rx="96" ry="9" fill="rgba(255,255,255,0.55)" />
    </g>
  );
}

function Strawberry({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 -2 C 11 -4 16 6 8 17 C 4 22 -4 22 -8 17 C -16 6 -11 -4 0 -2 Z"
        fill="var(--art-berry)"
      />
      <path d="M-7 -3 L0 -10 L7 -3 L2 0 L-2 0 Z" fill="var(--art-leaf)" />
      <g fill="rgba(255,240,220,0.8)">
        <circle cx="-3" cy="6" r="1.2" />
        <circle cx="3" cy="9" r="1.2" />
        <circle cx="-1" cy="14" r="1.2" />
      </g>
    </g>
  );
}

function Layer() {
  return (
    <g>
      <Plate />
      <rect x="112" y="132" width="176" height="68" rx="10" fill="var(--art-sponge)" />
      <rect x="112" y="156" width="176" height="9" fill="var(--art-cream)" />
      <rect x="112" y="178" width="176" height="9" fill="var(--art-cream)" />
      <rect x="120" y="92" width="160" height="46" rx="10" fill="var(--art-sponge)" />
      <rect x="120" y="112" width="160" height="8" fill="var(--art-cream)" />
      <path
        d="M112 100 Q 120 80 150 84 Q 200 70 250 84 Q 282 80 288 100 L288 120 Q 270 130 256 118 Q 244 134 228 120 Q 214 136 198 120 Q 182 134 168 120 Q 152 132 140 118 Q 124 128 112 120 Z"
        fill="var(--art-cream)"
      />
      <Strawberry x={170} y={78} />
      <Strawberry x={230} y={76} />
      <circle cx="200" cy="74" r="7" fill="var(--art-berry)" />
      <path d="M200 66 L200 60" stroke="var(--art-leaf)" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Cupcake() {
  return (
    <g>
      <Plate />
      <path d="M142 136 L258 136 L246 200 Q 244 206 236 206 L164 206 Q 156 206 154 200 Z" fill="var(--art-crust)" />
      <g stroke="rgba(255,255,255,0.35)" strokeWidth="3">
        <path d="M170 140 L174 204" />
        <path d="M192 140 L193 204" />
        <path d="M214 140 L212 204" />
        <path d="M236 140 L231 204" />
      </g>
      <path
        d="M136 138 Q 130 112 160 110 Q 156 90 186 88 Q 190 66 214 78 Q 240 74 242 100 Q 270 104 264 138 Q 200 150 136 138 Z"
        fill="var(--art-cream)"
      />
      <path d="M160 114 Q 200 126 242 102" stroke="rgba(190,140,100,0.35)" strokeWidth="3" fill="none" />
      <circle cx="200" cy="72" r="10" fill="var(--art-berry)" />
      <path d="M200 62 Q 204 54 212 54" stroke="var(--art-leaf)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Tart() {
  return (
    <g>
      <Plate />
      <path d="M108 150 L292 150 L280 192 Q 278 200 268 200 L132 200 Q 122 200 120 192 Z" fill="var(--art-crust)" />
      <g stroke="rgba(255,255,255,0.3)" strokeWidth="3">
        <path d="M132 154 L138 198" />
        <path d="M160 154 L162 198" />
        <path d="M188 154 L188 198" />
        <path d="M216 154 L214 198" />
        <path d="M244 154 L240 198" />
        <path d="M270 154 L262 198" />
      </g>
      <ellipse cx="200" cy="150" rx="92" ry="20" fill="var(--art-cream)" />
      <ellipse cx="200" cy="148" rx="80" ry="15" fill="var(--art-sponge)" opacity="0.55" />
      <Strawberry x={160} y={128} />
      <Strawberry x={200} y={122} />
      <Strawberry x={240} y={128} />
      <circle cx="180" cy="146" r="6" fill="var(--art-berry)" />
      <circle cx="222" cy="146" r="6" fill="var(--art-berry)" />
      <path d="M186 156 q6 -8 12 0" stroke="var(--art-leaf)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Loaf() {
  return (
    <g>
      <Plate />
      <path
        d="M96 168 Q 92 120 150 112 L250 112 Q 308 120 304 168 Q 304 196 276 198 L124 198 Q 96 196 96 168 Z"
        fill="var(--art-crust)"
      />
      <path
        d="M110 160 Q 108 128 156 122 L244 122 Q 292 128 290 160"
        fill="var(--art-sponge)"
        opacity="0.55"
      />
      <g stroke="var(--art-cream)" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.85">
        <path d="M150 132 Q 160 150 148 170" />
        <path d="M184 128 Q 194 150 182 172" />
        <path d="M218 128 Q 228 150 216 172" />
        <path d="M252 132 Q 262 150 250 170" />
      </g>
      <g fill="var(--art-cream)" opacity="0.8">
        <circle cx="130" cy="186" r="2" />
        <circle cx="170" cy="190" r="2" />
        <circle cx="226" cy="190" r="2" />
        <circle cx="268" cy="186" r="2" />
      </g>
    </g>
  );
}

function Cookies() {
  return (
    <g>
      <Plate />
      <g>
        <circle cx="150" cy="172" r="40" fill="var(--art-sponge)" />
        <circle cx="150" cy="172" r="40" fill="none" stroke="var(--art-crust)" strokeWidth="4" opacity="0.6" />
        <g fill="var(--art-choc)">
          <circle cx="138" cy="160" r="5" />
          <circle cx="162" cy="168" r="5" />
          <circle cx="146" cy="186" r="5" />
          <circle cx="170" cy="184" r="4" />
        </g>
      </g>
      <g>
        <circle cx="244" cy="166" r="44" fill="var(--art-sponge)" />
        <circle cx="244" cy="166" r="44" fill="none" stroke="var(--art-crust)" strokeWidth="4" opacity="0.6" />
        <g fill="var(--art-choc)">
          <circle cx="228" cy="150" r="5" />
          <circle cx="256" cy="156" r="5" />
          <circle cx="236" cy="176" r="5" />
          <circle cx="262" cy="182" r="5" />
          <circle cx="246" cy="164" r="4" />
        </g>
      </g>
      <g>
        <circle cx="200" cy="120" r="36" fill="var(--art-sponge)" />
        <circle cx="200" cy="120" r="36" fill="none" stroke="var(--art-crust)" strokeWidth="4" opacity="0.6" />
        <g fill="var(--art-choc)">
          <circle cx="188" cy="110" r="5" />
          <circle cx="210" cy="116" r="5" />
          <circle cx="198" cy="132" r="4" />
        </g>
      </g>
    </g>
  );
}

function Pudding() {
  return (
    <g>
      <Plate />
      <path d="M130 196 Q 120 160 150 134 L250 134 Q 280 160 270 196 Z" fill="var(--art-cream)" />
      <path d="M142 150 Q 200 166 258 150 L262 168 Q 200 186 138 168 Z" fill="var(--art-berry)" opacity="0.85" />
      <ellipse cx="200" cy="134" rx="52" ry="12" fill="var(--art-cream)" />
      <ellipse cx="200" cy="132" rx="44" ry="8" fill="var(--art-berry)" opacity="0.9" />
      <path d="M170 138 Q 186 124 214 128" stroke="rgba(255,255,255,0.7)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="200" cy="116" r="9" fill="var(--art-berry)" />
      <path d="M200 108 Q 204 100 212 100" stroke="var(--art-leaf)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g stroke="var(--art-leaf)" strokeWidth="3" strokeLinecap="round">
        <path d="M232 122 L246 114" />
        <path d="M236 128 L252 124" />
      </g>
    </g>
  );
}

const ART: Record<CakeVariant, () => ReactNode> = {
  layer: Layer,
  cupcake: Cupcake,
  tart: Tart,
  loaf: Loaf,
  cookies: Cookies,
  pudding: Pudding,
};

/**
 * Hình minh họa bánh vẽ bằng SVG, dùng thay ảnh khi công thức chưa có ảnh thật.
 * Màu nền và kiểu bánh được chọn ổn định theo tên món nên mỗi công thức luôn có một diện mạo riêng.
 */
export function CakeIllustration({
  title,
  className = "",
  variant,
}: CakeIllustrationProps) {
  const resolvedVariant = variant ?? pickCakeVariant(title);
  const tone = TONES[hashSeed(removeAccents(title)) % TONES.length];
  const Art = ART[resolvedVariant];

  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Hình minh họa món ${title}`}
      className={className}
    >
      <rect width="400" height="250" fill={tone.bg} />
      <circle cx="320" cy="60" r="120" fill="rgba(255,255,255,0.18)" />
      <circle cx="60" cy="230" r="110" fill="rgba(255,255,255,0.12)" />
      <Sprinkles ink={tone.ink} />
      <Art />
    </svg>
  );
}
