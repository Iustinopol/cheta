import { useId } from 'react'
import { artKind, emojiFor } from '../art.js'
import { SHAPES, CAT_DEFAULT, BRAND } from '../bottles.js'
import { PHOTOS } from '../photos.js'

// formă din ambalaj, pentru produsele adăugate de oameni
const KIND_SHAPE = { can: 'can', beerbottle: 'longneck', wine: 'bordeaux', fizz: 'champagne', spirit: 'tall', pet: 'pet', carton: 'carton', box: 'box' }

const short = (name) =>
  name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .join(' ')
    .toUpperCase()

export function lookFor(item) {
  const kind = artKind(item)
  if (kind === 'emoji') return null
  const base = CAT_DEFAULT[item.cat] || CAT_DEFAULT.vodka
  const brand = BRAND[item.name] || {}
  let s = brand.s || base.s
  if (!BRAND[item.name]) s = KIND_SHAPE[kind] || s
  // dozele de răcoritoare și berea la sticlă
  if (!brand.s && item.cat === 'racoritoare' && /doz/i.test(item.size || '')) s = 'can'
  if (!brand.s && item.cat === 'bere' && /sticl/i.test(item.size || '')) s = 'longneck'
  const look = { ...base, ...brand, s }
  if (SHAPES[s]?.can || SHAPES[s]?.carton || SHAPES[s]?.box) look.liq = null
  if (!look.t) look.t = short(item.name)
  return look
}

const light = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 200
}

function fitText(t, w, size) {
  // estimare simplă a lățimii, ca textul să încapă pe etichetă
  const est = t.length * size * 0.62
  return est > w ? { textLength: w, lengthAdjust: 'spacingAndGlyphs' } : {}
}

export default function ProductArt({ item, size = 72 }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  const photo = PHOTOS[item.name]
  const look = photo ? null : lookFor(item)

  if (photo) {
    return (
      <img
        className="art photo"
        src={`./drinks/${photo}`}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable="false"
        style={{ height: size, maxWidth: size * 0.95 }}
      />
    )
  }

  if (!look) {
    return (
      <div className="art art-emoji" style={{ width: size, height: size }} aria-hidden="true">
        <span style={{ fontSize: size * 0.56 }}>{emojiFor(item)}</span>
      </div>
    )
  }

  const sh = SHAPES[look.s] || SHAPES.tall
  // decupăm sus, ca dozele să umple cardul la fel ca sticlele
  const vtop = Math.max(0, (sh.top ?? sh.cap ?? (sh.foil ? 12 : 40)) - 6)
  const clip = `c${raw}`
  const gl = `g${raw}`
  const hl = `h${raw}`
  const [ly, lh] = sh.lab
  const lw = sh.w
  const lx = 40 - lw / 2
  const ls = sh.can || sh.carton || sh.box ? 'band' : look.ls || 'band'
  const fontSize = Math.min(lh * 0.34, sh.can ? 11 : 10)
  const textW = lw - 6
  const ty = ly + lh / 2 + fontSize * 0.36 - (look.sub ? 4 : 0)

  return (
    <svg className="art" width={(size * 80) / (204 - vtop)} height={size} viewBox={`0 ${vtop} 80 ${204 - vtop}`} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={sh.d} />
        </clipPath>
        <linearGradient id={gl} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.14" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.26" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.86" stopColor="#000" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={hl} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* umbra */}
      <ellipse cx="40" cy="196" rx={lw / 2 + 4} ry="3.5" fill="#3a2830" opacity="0.22" />

      {/* corp */}
      <path d={sh.d} fill={look.c} opacity={look.liq ? 0.45 : 1} />
      <g clipPath={`url(#${clip})`}>
        {look.liq && <rect x="0" y={sh.liqTop} width="80" height={200 - sh.liqTop} fill={look.liq} opacity={light(look.liq) ? 0.55 : 0.95} />}
        {look.liq && <rect x="0" y={sh.liqTop} width="80" height="2.5" fill="#fff" opacity="0.45" />}

        {/* doză: tablă colorată, inel sus și jos */}
        {sh.can && (
          <>
            <rect x="0" y={sh.top} width="80" height="12" fill="#d5dbe0" />
            <rect x="0" y={sh.top + 10} width="80" height="2" fill="#000" opacity="0.15" />
            <rect x="0" y="186" width="80" height="12" fill="#c3cad0" />
          </>
        )}
        {sh.carton && <rect x="0" y="40" width="80" height="20" fill="#000" opacity="0.08" />}

        {/* eticheta */}
        {ls === 'band' && <rect x="0" y={ly} width="80" height={lh} fill={look.l} />}
        {ls === 'band' && !sh.can && <rect x="0" y={ly + 2} width="80" height="1" fill={look.tc} opacity="0.35" />}
        {ls === 'band' && !sh.can && <rect x="0" y={ly + lh - 3} width="80" height="1" fill={look.tc} opacity="0.35" />}
        {ls === 'slant' && <path d={`M0,${ly + 10} L80,${ly - 8} V${ly + lh - 14} L0,${ly + lh + 4} Z`} fill={look.l} />}
        {ls === 'oval' && <ellipse cx="40" cy={ly + lh / 2} rx={lw / 2 - 3} ry={lh / 2} fill={look.l} />}
        {look.star && <path d={`M40,${ly - 16} l2.4,7.2 h7.6 l-6.2,4.5 2.4,7.3 -6.2,-4.5 -6.2,4.5 2.4,-7.3 -6.2,-4.5 h7.6 z`} fill={look.star} />}
        {look.claw && (
          <g stroke={look.claw} strokeWidth="3" strokeLinecap="round">
            <path d="M30,132 l3,40 M40,130 l0,44 M50,132 l-3,40" />
          </g>
        )}

        {/* lumina pe sticlă */}
        <rect x="0" y="0" width="80" height="200" fill={`url(#${gl})`} />
        {!sh.flat && <rect x={40 - lw / 2 + lw * 0.16} y={sh.neck ? sh.neck[1] + 8 : (sh.top || 50) + 14} width={lw * 0.07} height="90" rx="2" fill={`url(#${hl})`} />}
        {sh.flat && <rect x="20" y="70" width="8" height="126" fill="#fff" opacity="0.16" />}
      </g>

      <path d={sh.d} fill="none" stroke="#3a2830" strokeOpacity={look.liq ? 0.35 : 0.18} strokeWidth="1.2" />

      {/* text pe etichetă */}
      <text
        x="40"
        y={ty}
        textAnchor="middle"
        fontFamily="Fredoka, 'Plus Jakarta Sans', sans-serif"
        fontWeight="700"
        fontSize={fontSize}
        fill={look.tc}
        transform={ls === 'slant' ? `rotate(-12 40 ${ly + lh / 2})` : undefined}
        {...fitText(look.t, textW, fontSize)}
      >
        {look.t}
      </text>
      {look.sub && (
        <text x="40" y={ty + 9} textAnchor="middle" fontFamily="Georgia, serif" fontSize="6.5" fill={look.tc} opacity="0.85">
          {look.sub}
        </text>
      )}

      {/* capac / folie */}
      {sh.cap !== undefined && look.f && (
        <rect x={40 - (sh.neck ? 40 - (sh.d.match(/M([\d.]+)/)?.[1] || 33) : 7) - 1} y={sh.cap} width={2 * (40 - (sh.d.match(/M([\d.]+)/)?.[1] || 33)) + 2} height={sh.capH || 10} rx="2" fill={look.f} />
      )}
      {sh.foil && <path d={`M${40 - 8.5},${12} H${40 + 8.5} V${sh.neck[1]} C${40 + 9},${sh.foil - 8} ${40 + 14},${sh.foil - 4} ${40 + 15},${sh.foil} H${40 - 15} C${40 - 14},${sh.foil - 4} ${40 - 9},${sh.foil - 8} ${40 - 8.5},${sh.neck[1]} Z`} fill={look.f} />}
      {sh.foil && <rect x={40 - 8.5} y="12" width="17" height="70" fill={`url(#${gl})`} opacity="0.7" />}
      {sh.pet && <rect x="33" y={(sh.cap || 22) + 8} width="14" height="2.5" rx="1" fill={look.f} opacity="0.8" />}
      {sh.can && (
        <>
          <ellipse cx="40" cy={sh.top} rx={sh.w / 2 - 5} ry="2.6" fill="#e4e8ec" stroke="#aab2b8" strokeWidth="0.8" />
          <rect x="35" y={sh.top - 2.4} width="10" height="3.2" rx="1.6" fill="#b8c0c6" />
        </>
      )}
      {sh.box && <path d="M28,70 V58 Q28,52 34,52 H46 Q52,52 52,58 V70" fill="none" stroke={look.c} strokeWidth="4" />}
    </svg>
  )
}
