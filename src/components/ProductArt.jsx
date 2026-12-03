import { useId } from 'react'
import { artColors, artKind, emojiFor } from '../art.js'

// Formă de sticlă: gât îngust, umeri, corp drept, fund rotunjit. viewBox 0 0 60 100.
function bottle(nw, ny, sy, bw, by, bot = 96) {
  const cx = 30
  const nl = cx - nw / 2
  const nr = cx + nw / 2
  const bl = cx - bw / 2
  const br = cx + bw / 2
  return `M${nl},${ny} H${nr} V${sy} C${nr},${by - 4} ${br},${by - 8} ${br},${by + 2} V${bot - 4} Q${br},${bot} ${br - 4},${bot} H${bl + 4} Q${bl},${bot} ${bl},${bot - 4} V${by + 2} C${bl},${by - 8} ${nl},${by - 4} ${nl},${sy} Z`
}

const SHAPES = {
  can: { body: 'M15,20 Q15,15 20,15 H40 Q45,15 45,20 V90 Q45,95 40,95 H20 Q15,95 15,90 Z', label: [44, 26], top: true },
  beerbottle: { body: bottle(8, 8, 34, 24, 50), label: [60, 22], cap: [4, 6] },
  wine: { body: bottle(8, 6, 30, 22, 44), label: [58, 24], cap: [4, 14] },
  fizz: { body: bottle(9, 6, 30, 24, 46), label: [60, 22], foil: [6, 30] },
  spirit: { body: bottle(11, 14, 24, 30, 36), label: [50, 30], cap: [6, 10] },
  pet: { body: bottle(10, 12, 20, 26, 34), label: [50, 22], cap: [6, 8], ridges: true },
  carton: { body: 'M14,28 L22,16 H38 L46,28 V94 H14 Z', label: [46, 30] },
  box: { body: 'M8,30 H52 V94 H8 Z', label: [48, 28], handle: true },
}

export default function ProductArt({ item, size = 72 }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  const kind = artKind(item)

  if (kind === 'emoji') {
    return (
      <div className="art art-emoji" style={{ width: size, height: size }} aria-hidden="true">
        <span style={{ fontSize: size * 0.56 }}>{emojiFor(item)}</span>
      </div>
    )
  }

  const s = SHAPES[kind]
  const { c, l, f } = artColors(item)
  const clip = `clip${raw}`
  const [ly, lh] = s.label

  return (
    <svg className="art" width={size * 0.6} height={size} viewBox="0 0 60 100" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={s.body} />
        </clipPath>
        <linearGradient id={`g${raw}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="30" cy="97" rx="20" ry="2.5" fill="#000" opacity="0.35" />
      {s.handle && <path d="M22,30 V22 Q22,18 26,18 H34 Q38,18 38,22 V30" fill="none" stroke={c} strokeWidth="3" />}
      <path d={s.body} fill={c} />
      <g clipPath={`url(#${clip})`}>
        <rect x="0" y={ly} width="60" height={lh} fill={l} opacity="0.95" />
        <rect x="0" y={ly + lh * 0.42} width="60" height={lh * 0.16} fill={c} opacity="0.55" />
        {s.foil && <rect x="0" y={s.foil[0]} width="60" height={s.foil[1]} fill={f || '#e9c77b'} />}
        {s.ridges && [40, 46, 84, 90].map((y) => <rect key={y} x="0" y={y} width="60" height="1.2" fill="#000" opacity="0.15" />)}
        {s.top && <rect x="0" y="15" width="60" height="5" fill="#d7dde2" />}
        <rect x="0" y="0" width="60" height="100" fill={`url(#g${raw})`} />
      </g>
      {s.cap && <rect x={30 - (kind === 'spirit' ? 7 : 5)} y={s.cap[0]} width={kind === 'spirit' ? 14 : 10} height={s.cap[1]} rx="1.5" fill={f || '#2a1a10'} />}
      {s.top && <rect x="22" y="12" width="16" height="3" rx="1" fill="#b8c0c6" />}
    </svg>
  )
}
