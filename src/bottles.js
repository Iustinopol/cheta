// Forme și aspect pe brand, ca sticlele să semene cu cele reale.
// Coordonate: viewBox 0 0 80 200, centru x=40, fund y=196.
//
// s   = forma (vezi SHAPES)
// c   = culoarea sticlei / dozei
// liq = culoarea lichidului (dacă sticla e transparentă)
// l   = fundalul etichetei, tc = culoarea textului
// t   = textul de pe etichetă
// ls  = stilul etichetei: band | slant | glass | oval | none
// f   = capac / folie

// sticlă clasică: gât, umeri, corp
function bottle(nw, ny, sy, bw, by, bot = 196, round = 6) {
  const cx = 40
  const nl = cx - nw / 2
  const nr = cx + nw / 2
  const bl = cx - bw / 2
  const br = cx + bw / 2
  return `M${nl},${ny} H${nr} V${sy} C${nr},${by - 6} ${br},${by - 14} ${br},${by + 4} V${bot - round} Q${br},${bot} ${br - round},${bot} H${bl + round} Q${bl},${bot} ${bl},${bot - round} V${by + 4} C${bl},${by - 14} ${nl},${by - 6} ${nl},${sy} Z`
}

export const SHAPES = {
  can: { d: 'M22,70 H58 L63,80 V186 L58,196 H22 L17,186 V80 Z', lab: [104, 52], top: 70, can: true, w: 46 },
  slim: { d: 'M28,82 H52 L55,90 V188 L52,196 H28 L25,188 V90 Z', lab: [112, 52], top: 82, can: true, w: 30 },
  longneck: { d: bottle(12, 34, 84, 36, 116), lab: [140, 34], neck: [34, 84], cap: 34, w: 36, liqTop: 96 },
  bordeaux: { d: bottle(13, 14, 72, 42, 96), lab: [128, 44], neck: [14, 72], cap: 14, w: 42, liqTop: 92, capH: 28 },
  burgundy: { d: bottle(13, 14, 58, 46, 118, 196, 8), lab: [136, 42], neck: [14, 58], cap: 14, w: 46, liqTop: 96, capH: 28 },
  champagne: { d: bottle(16, 16, 60, 48, 116, 196, 9), lab: [138, 38], neck: [16, 60], foil: 86, w: 48, liqTop: 96 },
  tall: { d: bottle(15, 22, 48, 44, 66), lab: [104, 54], neck: [22, 48], cap: 14, capH: 14, w: 44, liqTop: 64 },
  absolut: { d: 'M33,36 H47 V52 C47,60 61,60 61,76 V188 Q61,196 53,196 H27 Q19,196 19,188 V76 C19,60 33,60 33,52 Z', lab: [104, 50], neck: [36, 52], cap: 26, capH: 10, w: 42, liqTop: 70 },
  square: { d: 'M34,30 H46 V54 Q46,62 54,62 H58 Q64,62 64,68 V190 Q64,196 58,196 H22 Q16,196 16,190 V68 Q16,62 22,62 H26 Q34,62 34,54 Z', lab: [98, 64], neck: [30, 54], cap: 20, capH: 12, w: 48, liqTop: 72, flat: true },
  round: { d: 'M33,40 H47 V66 C47,78 66,84 66,118 V180 Q66,196 50,196 H30 Q14,196 14,180 V118 C14,84 33,78 33,66 Z', lab: [118, 46], neck: [40, 66], cap: 28, capH: 14, w: 52, liqTop: 92 },
  pet: { d: 'M34,28 H46 V40 C46,48 62,54 62,74 V112 Q58,120 62,128 V186 Q62,196 52,196 H28 Q18,196 18,186 V128 Q22,120 18,112 V74 C18,54 34,48 34,40 Z', lab: [80, 30], neck: [28, 40], cap: 22, capH: 8, w: 44, liqTop: 50, pet: true },
  coke: { d: 'M34,28 H46 V40 C46,50 60,56 60,76 C60,92 54,100 54,112 C54,124 62,132 62,150 V186 Q62,196 52,196 H28 Q18,196 18,186 V150 C18,132 26,124 26,112 C26,100 20,92 20,76 C20,56 34,50 34,40 Z', lab: [104, 30], neck: [28, 40], cap: 22, capH: 8, w: 44, liqTop: 50, pet: true },
  carton: { d: 'M18,60 L28,40 H52 L62,60 V196 H18 Z', lab: [96, 70], w: 44, carton: true },
  box: { d: 'M10,70 H70 V196 H10 Z', lab: [100, 70], w: 60, box: true },
}

const RED = { c: '#3a0a16', l: '#f4ecd6', tc: '#5a1020', ls: 'band', f: '#5a1020' }
const WHITE = { s: 'burgundy', c: '#6c7a3a', liq: '#e9df8a', l: '#f8f2dc', tc: '#3a2a10', ls: 'band', f: '#d9b45a' }
const FIZZ = { s: 'champagne', c: '#1f3626', l: '#f4ecd6', tc: '#2a2a2a', ls: 'band', f: '#e2b84a' }
const CLEAR = '#eaf4f8'

export const CAT_DEFAULT = {
  bere: { s: 'can', c: '#c8902a', l: '#f4e3b5', ls: 'band' },
  vin: { s: 'bordeaux', ...RED },
  spumant: FIZZ,
  vodka: { s: 'tall', c: CLEAR, liq: '#f6fbff', l: '#ffffff', tc: '#1d3c8f', ls: 'band', f: '#9aa9b5' },
  whisky: { s: 'square', c: CLEAR, liq: '#c0741c', l: '#f4ecd6', tc: '#3a1a08', ls: 'band', f: '#2a1a10' },
  rom: { s: 'tall', c: CLEAR, liq: '#9a4a12', l: '#f4ecd6', tc: '#3a1a08', ls: 'band', f: '#2a1a10' },
  gin: { s: 'tall', c: CLEAR, liq: '#f6fbff', l: '#ffffff', tc: '#2f5d3a', ls: 'band', f: '#2f5d3a' },
  tequila: { s: 'tall', c: CLEAR, liq: '#fbf6e2', l: '#ffffff', tc: '#2a1a10', ls: 'band', f: '#2a1a10' },
  lichior: { s: 'bordeaux', c: CLEAR, liq: '#7a2a3a', l: '#f4ecd6', tc: '#2a1a10', ls: 'band', f: '#2a1a10' },
  racoritoare: { s: 'pet', c: '#dff0f5', liq: '#c8102e', l: '#ffffff', tc: '#c8102e', ls: 'band', f: '#c8102e' },
  apa: { s: 'pet', c: '#d8eefa', liq: '#e8f6ff', l: '#2a6fc9', tc: '#ffffff', ls: 'band', f: '#2a6fc9' },
}

export const BRAND = {
  // bere
  Ursus: { c: '#d4a53c', l: '#b3122e', tc: '#f8e6b8', t: 'URSUS' },
  Timișoreana: { c: '#1d4f9a', l: '#f2f2f2', tc: '#1d4f9a', t: 'TIMIȘOREANA' },
  Ciuc: { c: '#0a5a2b', l: '#e9c77b', tc: '#0a3a1b', t: 'CIUC' },
  Bergenbier: { c: '#1b3b7a', l: '#e9c77b', tc: '#1b3b7a', t: 'BERGENBIER' },
  Skol: { c: '#f2b600', l: '#c8102e', tc: '#ffffff', t: 'SKOL' },
  Tuborg: { c: '#0b7a3e', l: '#f2f2f2', tc: '#0b7a3e', t: 'TUBORG' },
  Carlsberg: { c: '#0b6b2e', l: '#f2f2f2', tc: '#0b6b2e', t: 'Carlsberg' },
  Heineken: { c: '#0f7a2f', l: '#f4f4f4', tc: '#0f7a2f', t: 'Heineken', star: '#d40f1e' },
  'Stella Artois': { c: '#e8e2d0', l: '#b00020', tc: '#f4ecd6', t: 'STELLA ARTOIS' },
  Silva: { c: '#1d1d1d', l: '#e9c77b', tc: '#1d1d1d', t: 'SILVA' },
  Peroni: { s: 'longneck', c: '#b08a3a', liq: '#e8c25a', l: '#0d2c6c', tc: '#ffffff', t: 'PERONI', f: '#0d2c6c' },
  Corona: { s: 'longneck', c: '#f3f6ef', liq: '#f4d35e', l: '#ffffff', tc: '#1d3c8f', t: 'Corona', f: '#e2b84a', ls: 'glass' },
  'Ursus Cooler (fără alcool)': { c: '#e8c547', l: '#2a8a4a', tc: '#ffffff', t: 'COOLER' },
  // vin
  'Jidvei Fetească Regală': { ...WHITE, t: 'JIDVEI' },
  'Cotnari Grasă': { ...WHITE, t: 'COTNARI' },
  'Recaș Sole Chardonnay': { ...WHITE, t: 'SOLE' },
  'Murfatlar Merlot': { t: 'MURFATLAR' },
  'Recaș Cocoșul Fetească Neagră': { t: 'COCOȘUL' },
  'Purcari Rară Neagră': { t: 'PURCARI', l: '#1d1d1d', tc: '#e9c77b', f: '#1d1d1d' },
  'Budureasca Premium': { t: 'BUDUREASCA' },
  'Domeniile Tohani Feteasca Neagră': { t: 'TOHANI' },
  'Lacerta Rosé': { s: 'burgundy', c: '#f3e6e6', liq: '#f0a0aa', l: '#ffffff', tc: '#7a2030', t: 'LACERTA', f: '#e8909f' },
  'Vin la bag-in-box': { s: 'box', c: '#7a1f2f', l: '#f4ecd6', tc: '#7a1f2f', t: 'VIN 3L' },
  // spumant
  Zarea: { t: 'ZAREA' },
  Angelli: { t: 'ANGELLI', f: '#c9c9d6', l: '#e8e0f0' },
  'Jidvei Spumant': { t: 'JIDVEI' },
  'Bolla Prosecco': { t: 'BOLLA', c: '#2e4a2a', f: '#d9c98a' },
  'Martini Prosecco': { t: 'MARTINI', c: '#2e4a2a', f: '#b3122e', l: '#ffffff', tc: '#b3122e' },
  'Moët & Chandon': { t: 'MOËT', c: '#12261c', f: '#e2b84a', l: '#ffffff', tc: '#1d1d1d', ls: 'oval' },
  // vodka
  Stalinskaya: { l: '#ffffff', tc: '#b30000', t: 'STALINSKAYA', f: '#b30000' },
  Smirnoff: { l: '#c8102e', tc: '#ffffff', t: 'SMIRNOFF', f: '#c8102e' },
  Wyborowa: { l: '#ffffff', tc: '#b3122e', t: 'WYBOROWA', f: '#b3122e' },
  Finlandia: { c: '#d9edf7', l: '#ffffff', tc: '#2a6fc9', t: 'FINLANDIA', f: '#2a6fc9', ls: 'glass' },
  Absolut: { s: 'absolut', c: '#e2f1fa', liq: '#f6fbff', tc: '#1d4f9a', t: 'ABSOLUT', f: '#9aa9b5', ls: 'glass' },
  Belvedere: { c: '#eef1f4', tc: '#3a3f44', t: 'BELVEDERE', f: '#c9c9d6', ls: 'glass' },
  'Grey Goose': { c: '#c9d9ea', liq: '#e8f0fa', tc: '#1d3c8f', t: 'GREY GOOSE', f: '#9aa9b5', ls: 'glass' },
  'Beluga Noble': { c: '#2a2f34', liq: null, l: '#e9c77b', tc: '#1d1d1d', t: 'BELUGA', f: '#e9c77b' },
  // whisky
  "Grant's": { l: '#f4ecd6', tc: '#b3122e', t: "GRANT'S", f: '#b3122e' },
  "Ballantine's": { l: '#b3122e', tc: '#f8e6b8', t: "BALLANTINE'S", f: '#e9c77b' },
  'Johnnie Walker Red Label': { l: '#c8102e', tc: '#ffffff', t: 'RED LABEL', f: '#c8102e', ls: 'slant' },
  'Jim Beam': { s: 'tall', l: '#f4ecd6', tc: '#1d1d1d', t: 'JIM BEAM', f: '#1d1d1d' },
  'Tullamore D.E.W.': { s: 'tall', l: '#2f5d3a', tc: '#f4ecd6', t: 'TULLAMORE', f: '#2f5d3a' },
  Jameson: { s: 'tall', c: '#1f5e2e', liq: null, l: '#f4ecd6', tc: '#1f5e2e', t: 'JAMESON', f: '#1f5e2e' },
  "Jack Daniel's": { l: '#141414', tc: '#ffffff', t: "JACK DANIEL'S", f: '#141414', sub: 'Old No.7' },
  'Johnnie Walker Black Label': { l: '#141414', tc: '#e9c77b', t: 'BLACK LABEL', f: '#e9c77b', ls: 'slant' },
  'Chivas Regal 12': { s: 'round', l: '#e9c77b', tc: '#5a1a1a', t: 'CHIVAS', f: '#5a1a1a' },
  // rom
  'Bacardi Carta Blanca': { liq: '#f8f8f4', l: '#ffffff', tc: '#c8102e', t: 'BACARDÍ', f: '#1d1d1d' },
  'Captain Morgan Spiced': { l: '#f4ecd6', tc: '#7a1010', t: 'CAPTAIN', f: '#1d1d1d' },
  'Havana Club 3 Años': { liq: '#f0d690', l: '#ffffff', tc: '#b3122e', t: 'HAVANA', f: '#b3122e' },
  'Kraken Black Spiced': { s: 'round', c: '#1a1a1a', liq: null, l: '#d9c9a0', tc: '#1a1a1a', t: 'KRAKEN', f: '#1a1a1a' },
  // gin
  "Gordon's": { c: '#cfe3c2', liq: '#f2fbef', l: '#f2c200', tc: '#b3122e', t: "GORDON'S", f: '#b3122e' },
  Beefeater: { l: '#ffffff', tc: '#c8102e', t: 'BEEFEATER', f: '#c8102e' },
  Tanqueray: { s: 'round', c: '#0b5a3a', liq: null, l: '#ffffff', tc: '#0b5a3a', t: 'TANQUERAY', f: '#c8102e' },
  'Bombay Sapphire': { s: 'square', c: '#2a6fc9', liq: null, l: '#d9e6ef', tc: '#1d3c8f', t: 'BOMBAY', f: '#9aa9b5' },
  "Hendrick's": { s: 'round', c: '#232323', liq: null, l: '#efe6d2', tc: '#232323', t: "HENDRICK'S", f: '#232323' },
  // tequila
  'Sierra Silver': { l: '#ffffff', tc: '#c8102e', t: 'SIERRA', f: '#c8102e' },
  'Olmeca Blanco': { l: '#ffffff', tc: '#2a1a10', t: 'OLMECA', f: '#2a1a10' },
  'Jose Cuervo Especial': { liq: '#e8b84a', l: '#1d3c8f', tc: '#ffffff', t: 'CUERVO', f: '#c8102e' },
  // lichior
  'Martini Bianco': { s: 'tall', liq: '#f4f0d8', l: '#ffffff', tc: '#b3122e', t: 'MARTINI', f: '#b3122e' },
  Aperol: { s: 'round', liq: '#ff6b1a', l: '#f4ecd6', tc: '#c8102e', t: 'APEROL', f: '#e9c77b' },
  Malibu: { s: 'round', c: '#fafafa', liq: null, l: '#fafafa', tc: '#e85a9a', t: 'Malibu', f: '#1d1d1d', ls: 'glass' },
  Campari: { s: 'tall', liq: '#d0102a', l: '#f4ecd6', tc: '#c8102e', t: 'CAMPARI', f: '#1d1d1d' },
  Jägermeister: { s: 'square', c: '#0f3d22', liq: null, l: '#e9a23b', tc: '#0f3d22', t: 'JÄGER', f: '#e9a23b' },
  Baileys: { s: 'round', c: '#3a2416', liq: null, l: '#efe6d2', tc: '#3a2416', t: 'BAILEYS', f: '#1d1d1d' },
  'Metaxa 5*': { s: 'square', liq: '#a0561c', l: '#1d3c8f', tc: '#e9c77b', t: 'METAXA', f: '#e9c77b' },
  Disaronno: { s: 'square', liq: '#b0601c', l: '#e9c77b', tc: '#3a1a08', t: 'DISARONNO', f: '#1d1d1d' },
  'Pălincă / țuică': { s: 'tall', liq: '#f2e6a8', l: '#2f5d3a', tc: '#f4ecd6', t: 'PĂLINCĂ', f: '#7a3e10' },
  // răcoritoare
  'Coca-Cola': { s: 'coke', liq: '#3a1408', l: '#e41e2b', tc: '#ffffff', t: 'Coca-Cola', f: '#e41e2b' },
  'Coca-Cola Zero': { s: 'coke', liq: '#3a1408', l: '#1a1a1a', tc: '#e41e2b', t: 'Coca-Cola', f: '#1a1a1a' },
  Pepsi: { liq: '#2a1208', l: '#004b93', tc: '#ffffff', t: 'PEPSI', f: '#004b93' },
  'Fanta Portocale': { liq: '#ff8a00', l: '#1d4f9a', tc: '#ffffff', t: 'Fanta', f: '#1d4f9a' },
  Sprite: { c: '#bfe6c8', liq: '#eefaf0', l: '#00a651', tc: '#ffffff', t: 'Sprite', f: '#00a651' },
  'Schweppes Tonic': { liq: '#f4f2dc', l: '#e0b400', tc: '#1d1d1d', t: 'Schweppes', f: '#e0b400' },
  'Schweppes Bitter Lemon': { liq: '#f0e48a', l: '#2f5d3a', tc: '#f2e04a', t: 'Schweppes', f: '#e0b400' },
  'Granini suc portocale': { s: 'carton', c: '#f39200', l: '#ffffff', tc: '#2f5d3a', t: 'granini' },
  'Cappy pere/piersici': { s: 'carton', c: '#f6b26b', l: '#ffffff', tc: '#c8102e', t: 'Cappy' },
  'Red Bull': { s: 'slim', c: '#c7ced6', l: '#1d3c8f', tc: '#e9c77b', t: 'Red Bull' },
  Monster: { s: 'can', c: '#141414', l: '#141414', tc: '#7ac943', t: 'MONSTER', claw: '#7ac943' },
  Hell: { s: 'slim', c: '#c8102e', l: '#1a1a1a', tc: '#ffffff', t: 'HELL' },
  // apă
  'Dorna plată': { t: 'DORNA', l: '#1d4f9a' },
  'Borsec minerală': { t: 'BORSEC', l: '#c8102e', f: '#c8102e' },
  'Aqua Carpatica plată': { t: 'AQUA', l: '#2f5d3a', f: '#2f5d3a' },
}
