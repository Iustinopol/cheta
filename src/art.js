// Culorile ambalajelor, ca ilustrațiile să semene cu produsul real.
// c = corpul (sticlă/doză), l = eticheta, f = folie/capac (opțional)

export const CAT_ART = {
  bere: { c: '#c8902a', l: '#f4e3b5' },
  vin: { c: '#4a0f1f', l: '#efe6d2' },
  spumant: { c: '#1d3a2a', l: '#efe6d2', f: '#e9c77b' },
  vodka: { c: '#d9e6ef', l: '#ffffff', f: '#9aa9b5' },
  whisky: { c: '#a0561c', l: '#efe6d2', f: '#2a1a10' },
  rom: { c: '#6b3410', l: '#efe6d2', f: '#2a1a10' },
  gin: { c: '#bfdccf', l: '#ffffff', f: '#2f5d3a' },
  tequila: { c: '#e2cf8f', l: '#ffffff', f: '#2a1a10' },
  lichior: { c: '#7a2a3a', l: '#efe6d2', f: '#2a1a10' },
  racoritoare: { c: '#c8102e', l: '#ffffff', f: '#c8102e' },
  apa: { c: '#9fd0f0', l: '#2a6fc9', f: '#2a6fc9' },
}

const RED_WINE = { c: '#3d0c18', l: '#efe6d2' }
const WHITE_WINE = { c: '#33502a', l: '#f4ecd6' }
const FIZZ = { c: '#1d3a2a', l: '#f4ecd6', f: '#e9c77b' }

export const BRAND_ART = {
  // bere
  Ursus: { c: '#c79a3b', l: '#b3122e' },
  Timișoreana: { c: '#1d4f9a', l: '#f2f2f2' },
  Ciuc: { c: '#0a5a2b', l: '#e9c77b' },
  Bergenbier: { c: '#1b3b7a', l: '#e9c77b' },
  Skol: { c: '#e0ac00', l: '#c8102e' },
  Tuborg: { c: '#0b7a3e', l: '#f2f2f2' },
  Carlsberg: { c: '#0b6b2e', l: '#f2f2f2' },
  Heineken: { c: '#0f7a2f', l: '#d40f1e' },
  'Stella Artois': { c: '#d9b45a', l: '#b00020' },
  Silva: { c: '#1d1d1d', l: '#e9c77b' },
  Peroni: { c: '#0d2c6c', l: '#f2f2f2', f: '#0d2c6c' },
  Corona: { c: '#f3d77a', l: '#1d3c8f', f: '#e9c77b' },
  'Ursus Cooler (fără alcool)': { c: '#e8c547', l: '#2a8a4a' },
  // vin
  'Jidvei Fetească Regală': WHITE_WINE,
  'Cotnari Grasă': WHITE_WINE,
  'Recaș Sole Chardonnay': WHITE_WINE,
  'Murfatlar Merlot': RED_WINE,
  'Recaș Cocoșul Fetească Neagră': RED_WINE,
  'Purcari Rară Neagră': RED_WINE,
  'Budureasca Premium': RED_WINE,
  'Domeniile Tohani Feteasca Neagră': RED_WINE,
  'Lacerta Rosé': { c: '#e8909f', l: '#ffffff' },
  'Vin la bag-in-box': { c: '#7a1f2f', l: '#efe6d2' },
  // spumant
  Zarea: FIZZ,
  Angelli: { c: '#1d3a2a', l: '#e8e0f0', f: '#c9c9d6' },
  'Jidvei Spumant': FIZZ,
  'Bolla Prosecco': { c: '#2e4a2a', l: '#f4ecd6', f: '#d9c98a' },
  'Martini Prosecco': { c: '#2e4a2a', l: '#f4ecd6', f: '#b3122e' },
  'Moët & Chandon': { c: '#12261c', l: '#f4ecd6', f: '#e9c77b' },
  // vodka
  Stalinskaya: { c: '#e4ecf2', l: '#b30000', f: '#b30000' },
  Smirnoff: { c: '#e4ecf2', l: '#c8102e', f: '#c8102e' },
  Wyborowa: { c: '#d7e6ef', l: '#ffffff', f: '#b3122e' },
  Finlandia: { c: '#cfe8f5', l: '#ffffff', f: '#2a6fc9' },
  Absolut: { c: '#c5e0f2', l: '#1d4f9a', f: '#9aa9b5' },
  Belvedere: { c: '#eef1f4', l: '#c9c9d6', f: '#c9c9d6' },
  'Grey Goose': { c: '#9fb6d6', l: '#ffffff', f: '#9aa9b5' },
  'Beluga Noble': { c: '#3a3f44', l: '#e9c77b', f: '#e9c77b' },
  // whisky
  "Grant's": { c: '#a3611f', l: '#f4ecd6', f: '#b3122e' },
  "Ballantine's": { c: '#8a4b16', l: '#b3122e', f: '#e9c77b' },
  'Johnnie Walker Red Label': { c: '#a8541b', l: '#c8102e', f: '#c8102e' },
  'Jim Beam': { c: '#8b4513', l: '#f4ecd6', f: '#1d1d1d' },
  'Tullamore D.E.W.': { c: '#8a5a20', l: '#2f5d3a', f: '#2f5d3a' },
  Jameson: { c: '#1f5e2e', l: '#f4ecd6', f: '#1f5e2e' },
  "Jack Daniel's": { c: '#1d1d1d', l: '#f2f2f2', f: '#1d1d1d' },
  'Johnnie Walker Black Label': { c: '#5a2c0c', l: '#1d1d1d', f: '#e9c77b' },
  'Chivas Regal 12': { c: '#7a3e10', l: '#e9c77b', f: '#5a1a1a' },
  // rom
  'Bacardi Carta Blanca': { c: '#eef1f4', l: '#c8102e', f: '#1d1d1d' },
  'Captain Morgan Spiced': { c: '#6b2d0f', l: '#e9c77b', f: '#1d1d1d' },
  'Havana Club 3 Años': { c: '#e0c27a', l: '#b3122e', f: '#b3122e' },
  'Kraken Black Spiced': { c: '#1a1a1a', l: '#d9c9a0', f: '#1a1a1a' },
  // gin
  "Gordon's": { c: '#c6dcb9', l: '#e0b400', f: '#b3122e' },
  Beefeater: { c: '#d7e8ee', l: '#c8102e', f: '#c8102e' },
  Tanqueray: { c: '#0b5a3a', l: '#c8102e', f: '#c8102e' },
  'Bombay Sapphire': { c: '#2a6fc9', l: '#d9e6ef', f: '#9aa9b5' },
  "Hendrick's": { c: '#232323', l: '#efe6d2', f: '#232323' },
  // tequila
  'Sierra Silver': { c: '#e4ecf2', l: '#c8102e', f: '#c8102e' },
  'Olmeca Blanco': { c: '#e4ecf2', l: '#2a1a10', f: '#2a1a10' },
  'Jose Cuervo Especial': { c: '#d9b45a', l: '#1d3c8f', f: '#c8102e' },
  // lichior
  'Martini Bianco': { c: '#e9e3cf', l: '#b3122e', f: '#b3122e' },
  Aperol: { c: '#ff6b1a', l: '#f4ecd6', f: '#e9c77b' },
  Malibu: { c: '#f6f6f6', l: '#e85a9a', f: '#1d1d1d' },
  Campari: { c: '#c8102e', l: '#f4ecd6', f: '#1d1d1d' },
  Jägermeister: { c: '#0f3d22', l: '#e9a23b', f: '#e9a23b' },
  Baileys: { c: '#3a2416', l: '#efe6d2', f: '#1d1d1d' },
  'Metaxa 5*': { c: '#8a4b16', l: '#1d3c8f', f: '#e9c77b' },
  Disaronno: { c: '#a0561c', l: '#e9c77b', f: '#1d1d1d' },
  'Pălincă / țuică': { c: '#efe3ad', l: '#2f5d3a', f: '#7a3e10' },
  // răcoritoare
  'Coca-Cola': { c: '#e41e2b', l: '#ffffff', f: '#e41e2b' },
  'Coca-Cola Zero': { c: '#1a1a1a', l: '#e41e2b', f: '#1a1a1a' },
  Pepsi: { c: '#004b93', l: '#e41e2b', f: '#004b93' },
  'Fanta Portocale': { c: '#ff8200', l: '#1d4f9a', f: '#1d4f9a' },
  Sprite: { c: '#00a651', l: '#f2f2f2', f: '#00a651' },
  'Schweppes Tonic': { c: '#efe8b8', l: '#e0b400', f: '#e0b400' },
  'Schweppes Bitter Lemon': { c: '#e6d34a', l: '#2f5d3a', f: '#e0b400' },
  'Granini suc portocale': { c: '#f39200', l: '#2f5d3a' },
  'Cappy pere/piersici': { c: '#f6b26b', l: '#c8102e' },
  'Red Bull': { c: '#1d3c8f', l: '#e9c77b' },
  Monster: { c: '#141414', l: '#7ac943' },
  Hell: { c: '#c8102e', l: '#1a1a1a' },
  // apă
  'Dorna plată': { c: '#a8d6f2', l: '#1d4f9a', f: '#1d4f9a' },
  'Borsec minerală': { c: '#9fd0f0', l: '#c8102e', f: '#c8102e' },
  'Aqua Carpatica plată': { c: '#b8e0f5', l: '#2f5d3a', f: '#2f5d3a' },
}

// Pentru mâncare și altele: emoji după cuvinte din nume
const EMOJI = [
  [/mici/i, '🍢'],
  [/ceaf|porc/i, '🥩'],
  [/pui/i, '🍗'],
  [/sarmal/i, '🥬'],
  [/boeuf|salat/i, '🥗'],
  [/mezel/i, '🥓'],
  [/brânz|branz/i, '🧀'],
  [/pizza/i, '🍕'],
  [/pâine|paine/i, '🥖'],
  [/muștar|mustar|ketchup/i, '🥫'],
  [/chips|pringles/i, '🥔'],
  [/alune|fistic/i, '🥜'],
  [/covrig|sărăț|sarat/i, '🥨'],
  [/ciocolat|milka/i, '🍫'],
  [/cozonac/i, '🍞'],
  [/tort/i, '🎂'],
  [/fruct/i, '🍇'],
  [/gheaț|gheat/i, '🧊'],
  [/pahar/i, '🥤'],
  [/farfur/i, '🍽️'],
  [/șervețel|servetel/i, '🧻'],
  [/artific/i, '🎆'],
  [/confetti|decor/i, '🎉'],
]
const CAT_EMOJI = { mancare: '🍽️', snacks: '🍿', altele: '✨' }

export const emojiFor = (item) => EMOJI.find(([re]) => re.test(item.name))?.[1] || CAT_EMOJI[item.cat] || '🛍️'

export function artKind(item) {
  const s = String(item.size || '')
  switch (item.cat) {
    case 'bere':
      return /sticl/i.test(s) ? 'beerbottle' : 'can'
    case 'vin':
      return /bag|box|\b3\s*l/i.test(`${item.name} ${s}`) ? 'box' : 'wine'
    case 'spumant':
      return 'fizz'
    case 'vodka':
    case 'whisky':
    case 'rom':
    case 'gin':
    case 'tequila':
    case 'lichior':
      return 'spirit'
    case 'racoritoare':
      return /doz/i.test(s) ? 'can' : /cutie/i.test(s) ? 'carton' : 'pet'
    case 'apa':
      return 'pet'
    default:
      return 'emoji'
  }
}

export const artColors = (item) => ({ ...CAT_ART[item.cat], ...BRAND_ART[item.name] })

// Culoare stabilă pentru avatarul fiecărui om
const AVATAR = ['#e9c77b', '#ff6b8b', '#5ee0a0', '#7cc4ff', '#c79bff', '#ffa45c', '#4fd1c5', '#f6e05e']
export const avatarColor = (uid = '') => {
  let h = 0
  for (const ch of uid) h = (h * 31 + ch.charCodeAt(0)) | 0
  return AVATAR[Math.abs(h) % AVATAR.length]
}
