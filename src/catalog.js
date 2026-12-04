// Catalog prestabilit. Prețurile sunt ESTIMATIVE (lei, magazin, 2026) —
// hostul le poate modifica din aplicație pentru camera lui.
// Format: [categorie, produs, ambalaj, preț bucată, [bucăți în bax, preț bax]?]

export const CATEGORIES = [
  { id: 'bere', label: 'Bere', icon: '🍺' },
  { id: 'vin', label: 'Vin', icon: '🍷' },
  { id: 'spumant', label: 'Șampanie & spumant', icon: '🥂' },
  { id: 'vodka', label: 'Vodka', icon: '🍸' },
  { id: 'whisky', label: 'Whisky', icon: '🥃' },
  { id: 'rom', label: 'Rom', icon: '🏴‍☠️' },
  { id: 'gin', label: 'Gin', icon: '🌿' },
  { id: 'tequila', label: 'Tequila', icon: '🌵' },
  { id: 'lichior', label: 'Lichioruri & aperitive', icon: '🍹' },
  { id: 'racoritoare', label: 'Răcoritoare & energizante', icon: '🥤' },
  { id: 'apa', label: 'Apă', icon: '💧' },
  { id: 'mancare', label: 'Mâncare', icon: '🍖' },
  { id: 'snacks', label: 'Snacks & dulciuri', icon: '🍿' },
  { id: 'altele', label: 'Altele', icon: '🎆' },
]

const raw = [
  // Bere
  ['bere', 'Ursus', 'Doză 0.5L', 5.5, [24, 110]],
  ['bere', 'Timișoreana', 'Doză 0.5L', 5, [24, 100]],
  ['bere', 'Ciuc', 'Doză 0.5L', 4.5, [24, 90]],
  ['bere', 'Bergenbier', 'Doză 0.5L', 4.5, [24, 88]],
  ['bere', 'Skol', 'Doză 0.5L', 4, [24, 80]],
  ['bere', 'Tuborg', 'Doză 0.5L', 6, [24, 120]],
  ['bere', 'Carlsberg', 'Doză 0.5L', 6.5, [24, 130]],
  ['bere', 'Heineken', 'Doză 0.5L', 7, [24, 145]],
  ['bere', 'Stella Artois', 'Doză 0.5L', 7.5, [24, 155]],
  ['bere', 'Silva', 'Doză 0.5L', 7, [24, 140]],
  ['bere', 'Peroni', 'Sticlă 0.33L', 7, [24, 150]],
  ['bere', 'Corona', 'Sticlă 0.355L', 8, [24, 170]],
  ['bere', 'Ursus Cooler (fără alcool)', 'Doză 0.5L', 6, [24, 120]],
  ['bere', 'Bucegi', 'Doză 0.5L', 3.5, [24, 72]],
  ['bere', 'Golden Brau', 'Doză 0.5L', 3.5, [24, 70]],
  ['bere', "Beck's", 'Doză 0.5L', 6, [24, 125]],
  ['bere', 'Kozel Premium', 'Doză 0.5L', 6, [24, 125]],
  ['bere', 'Pilsner Urquell', 'Doză 0.5L', 7.5, [24, 155]],
  ['bere', 'Desperados', 'Sticlă 0.4L', 8, [24, 170]],
  ['bere', 'Leffe Blonde', 'Sticlă 0.33L', 9, [24, 190]],
  ['bere', 'Hoegaarden', 'Sticlă 0.33L', 8, [24, 170]],
  ['bere', 'Guinness Draught', 'Doză 0.44L', 10, [24, 210]],
  ['bere', 'Ciuc Radler Lămâie', 'Doză 0.5L', 4.5, [24, 90]],
  ['bere', 'Somersby (cidru)', 'Doză 0.5L', 6.5, [24, 135]],
  ['bere', 'Strongbow (cidru)', 'Doză 0.5L', 6.5, [24, 135]],
  ['bere', 'Smirnoff Ice', 'Sticlă 0.275L', 8, [24, 170]],

  // Vin
  ['vin', 'Jidvei Fetească Regală', 'Sticlă 0.75L', 30],
  ['vin', 'Cotnari Grasă', 'Sticlă 0.75L', 28],
  ['vin', 'Murfatlar Merlot', 'Sticlă 0.75L', 30],
  ['vin', 'Recaș Sole Chardonnay', 'Sticlă 0.75L', 45],
  ['vin', 'Recaș Cocoșul Fetească Neagră', 'Sticlă 0.75L', 30],
  ['vin', 'Purcari Rară Neagră', 'Sticlă 0.75L', 70],
  ['vin', 'Budureasca Premium', 'Sticlă 0.75L', 40],
  ['vin', 'Lacerta Rosé', 'Sticlă 0.75L', 55],
  ['vin', 'Domeniile Tohani Feteasca Neagră', 'Sticlă 0.75L', 35],
  ['vin', 'Vin la bag-in-box', '3L', 60],
  ['vin', 'Castel Huniade Sauvignon Blanc', 'Sticlă 0.75L', 25],
  ['vin', 'Negru de Purcari', 'Sticlă 0.75L', 140],
  ['vin', 'Cotnari Busuioacă de Bohotin', 'Sticlă 0.75L', 32],
  ['vin', 'Beciul Domnesc Fetească Neagră', 'Sticlă 0.75L', 28],
  ['vin', 'Sâmburești Cabernet Sauvignon', 'Sticlă 0.75L', 35],

  // Spumant
  ['spumant', 'Zarea', 'Sticlă 0.75L', 25, [6, 140]],
  ['spumant', 'Angelli', 'Sticlă 0.75L', 30, [6, 170]],
  ['spumant', 'Jidvei Spumant', 'Sticlă 0.75L', 38],
  ['spumant', 'Bolla Prosecco', 'Sticlă 0.75L', 45],
  ['spumant', 'Martini Prosecco', 'Sticlă 0.75L', 50],
  ['spumant', 'Moët & Chandon', 'Sticlă 0.75L', 300],
  ['spumant', 'Freixenet Cordon Negro', 'Sticlă 0.75L', 55],
  ['spumant', 'Martini Asti', 'Sticlă 0.75L', 55],
  ['spumant', 'Veuve Clicquot Brut', 'Sticlă 0.75L', 350],

  // Vodka
  ['vodka', 'Stalinskaya', 'Sticlă 0.7L', 45],
  ['vodka', 'Smirnoff', 'Sticlă 0.7L', 65],
  ['vodka', 'Wyborowa', 'Sticlă 0.7L', 60],
  ['vodka', 'Finlandia', 'Sticlă 0.7L', 75],
  ['vodka', 'Absolut', 'Sticlă 0.7L', 85],
  ['vodka', 'Belvedere', 'Sticlă 0.7L', 160],
  ['vodka', 'Grey Goose', 'Sticlă 0.7L', 180],
  ['vodka', 'Beluga Noble', 'Sticlă 0.7L', 200],
  ['vodka', 'Nemiroff', 'Sticlă 0.7L', 55],
  ['vodka', 'Russian Standard', 'Sticlă 0.7L', 70],
  ['vodka', 'Eristoff', 'Sticlă 0.7L', 55],

  // Whisky
  ['whisky', "Grant's", 'Sticlă 0.7L', 75],
  ['whisky', "Ballantine's", 'Sticlă 0.7L', 80],
  ['whisky', 'Johnnie Walker Red Label', 'Sticlă 0.7L', 85],
  ['whisky', 'Jim Beam', 'Sticlă 0.7L', 85],
  ['whisky', 'Tullamore D.E.W.', 'Sticlă 0.7L', 105],
  ['whisky', 'Jameson', 'Sticlă 0.7L', 110],
  ['whisky', "Jack Daniel's", 'Sticlă 0.7L', 120],
  ['whisky', 'Johnnie Walker Black Label', 'Sticlă 0.7L', 160],
  ['whisky', 'Chivas Regal 12', 'Sticlă 0.7L', 170],
  ['whisky', "Teacher's", 'Sticlă 0.7L', 70],
  ['whisky', "Jack Daniel's Honey", 'Sticlă 0.7L', 125],
  ['whisky', 'Bushmills Original', 'Sticlă 0.7L', 100],
  ['whisky', 'Glenfiddich 12', 'Sticlă 0.7L', 220],

  // Rom
  ['rom', 'Bacardi Carta Blanca', 'Sticlă 0.7L', 80],
  ['rom', 'Captain Morgan Spiced', 'Sticlă 0.7L', 85],
  ['rom', 'Havana Club 3 Años', 'Sticlă 0.7L', 85],
  ['rom', 'Kraken Black Spiced', 'Sticlă 0.7L', 130],
  ['rom', 'Captain Morgan Black', 'Sticlă 0.7L', 95],
  ['rom', 'Bumbu Original', 'Sticlă 0.7L', 190],

  // Gin
  ['gin', "Gordon's", 'Sticlă 0.7L', 75],
  ['gin', 'Beefeater', 'Sticlă 0.7L', 90],
  ['gin', 'Tanqueray', 'Sticlă 0.7L', 110],
  ['gin', 'Bombay Sapphire', 'Sticlă 0.7L', 120],
  ['gin', "Hendrick's", 'Sticlă 0.7L', 200],
  ['gin', 'Malfy Limone', 'Sticlă 0.7L', 130],
  ['gin', 'Gin Mare', 'Sticlă 0.7L', 210],

  // Tequila
  ['tequila', 'Sierra Silver', 'Sticlă 0.7L', 95],
  ['tequila', 'Olmeca Blanco', 'Sticlă 0.7L', 100],
  ['tequila', 'Jose Cuervo Especial', 'Sticlă 0.7L', 110],
  ['tequila', 'Patrón Silver', 'Sticlă 0.7L', 260],

  // Lichior & aperitive
  ['lichior', 'Martini Bianco', 'Sticlă 1L', 55],
  ['lichior', 'Aperol', 'Sticlă 0.7L', 75],
  ['lichior', 'Malibu', 'Sticlă 0.7L', 75],
  ['lichior', 'Campari', 'Sticlă 0.7L', 85],
  ['lichior', 'Jägermeister', 'Sticlă 0.7L', 95],
  ['lichior', "Baileys", 'Sticlă 0.7L', 95],
  ['lichior', 'Metaxa 5*', 'Sticlă 0.7L', 95],
  ['lichior', 'Disaronno', 'Sticlă 0.7L', 110],
  ['lichior', 'Pălincă / țuică', 'Sticlă 0.7L', 70],
  ['lichior', 'Martini Rosso', 'Sticlă 1L', 55],
  ['lichior', 'Kahlúa', 'Sticlă 0.7L', 90],
  ['lichior', 'Cointreau', 'Sticlă 0.7L', 120],
  ['lichior', 'Fernet Branca', 'Sticlă 0.7L', 95],
  ['lichior', 'Sambuca Ramazzotti', 'Sticlă 0.7L', 85],
  ['lichior', 'Limoncello', 'Sticlă 0.7L', 70],
  ['lichior', 'Becherovka', 'Sticlă 0.7L', 80],
  ['lichior', 'Amarula', 'Sticlă 0.7L', 95],

  // Răcoritoare
  ['racoritoare', 'Coca-Cola', 'PET 2L', 11, [6, 60]],
  ['racoritoare', 'Coca-Cola Zero', 'PET 2L', 11, [6, 60]],
  ['racoritoare', 'Pepsi', 'PET 2L', 10, [6, 54]],
  ['racoritoare', 'Fanta Portocale', 'PET 2L', 10, [6, 54]],
  ['racoritoare', 'Sprite', 'PET 2L', 10, [6, 54]],
  ['racoritoare', 'Schweppes Tonic', 'PET 1.5L', 9, [6, 48]],
  ['racoritoare', 'Schweppes Bitter Lemon', 'PET 1.5L', 9, [6, 48]],
  ['racoritoare', 'Granini suc portocale', 'Cutie 1L', 12],
  ['racoritoare', 'Cappy pere/piersici', 'Cutie 1L', 11],
  ['racoritoare', 'Red Bull', 'Doză 0.25L', 7.5, [24, 160]],
  ['racoritoare', 'Monster', 'Doză 0.5L', 8, [12, 90]],
  ['racoritoare', 'Hell', 'Doză 0.25L', 3.5, [24, 72]],
  ['racoritoare', 'Coca-Cola doză', 'Doză 0.33L', 4.5, [24, 100]],
  ['racoritoare', 'Pepsi Max', 'PET 2L', 10, [6, 54]],
  ['racoritoare', '7Up', 'PET 2L', 9, [6, 50]],
  ['racoritoare', 'Mountain Dew', 'PET 2L', 9, [6, 50]],
  ['racoritoare', 'Schweppes Ginger Ale', 'PET 1.5L', 9, [6, 48]],
  ['racoritoare', 'Lipton Ice Tea Piersică', 'PET 1.5L', 8, [6, 45]],
  ['racoritoare', 'Fuzetea Lămâie', 'PET 1.5L', 8, [6, 45]],
  ['racoritoare', 'Prigat portocale', 'PET 1.75L', 9, [6, 50]],
  ['racoritoare', 'Red Bull Sugarfree', 'Doză 0.25L', 7.5, [24, 160]],
  ['racoritoare', 'Burn', 'Doză 0.25L', 5, [24, 110]],

  // Apă
  ['apa', 'Dorna plată', 'PET 2L', 4.5, [6, 22]],
  ['apa', 'Borsec minerală', 'PET 2L', 5, [6, 25]],
  ['apa', 'Aqua Carpatica plată', 'PET 1.5L', 5, [6, 26]],
  ['apa', 'Perla Harghitei', 'PET 2L', 4, [6, 20]],
  ['apa', 'Izvorul Minunilor', 'PET 2L', 4, [6, 20]],
  ['apa', 'Bucovina minerală', 'PET 2L', 4, [6, 20]],
  ['apa', 'San Pellegrino', 'Sticlă 0.75L', 9, [12, 100]],

  // Mâncare
  ['mancare', 'Mici', '10 buc', 30],
  ['mancare', 'Ceafă de porc', '1 kg', 32],
  ['mancare', 'Piept de pui', '1 kg', 35],
  ['mancare', 'Sarmale', '1 kg', 70],
  ['mancare', 'Salată de boeuf', '1 kg', 60],
  ['mancare', 'Platou mezeluri', '~1 kg', 120],
  ['mancare', 'Platou brânzeturi', '~1 kg', 130],
  ['mancare', 'Pizza mare', '1 buc', 50],
  ['mancare', 'Pâine', '1 buc', 5],
  ['mancare', 'Muștar / ketchup', '1 buc', 8],

  // Snacks & dulciuri
  ['snacks', 'Lay’s chips', 'Pungă 140g', 10],
  ['snacks', 'Pringles', 'Tub 165g', 12],
  ['snacks', 'Alune / fistic', 'Pungă 150g', 12],
  ['snacks', 'Covrigei / sărățele', 'Pungă 200g', 6],
  ['snacks', 'Ciocolată Milka', 'Tabletă 100g', 8],
  ['snacks', 'Cozonac', '1 buc', 35],
  ['snacks', 'Tort', '~2 kg', 150],
  ['snacks', 'Fructe asortate', '1 kg', 20],

  // Altele
  ['altele', 'Gheață', 'Sac 2kg', 8],
  ['altele', 'Pahare plastic', '50 buc', 15],
  ['altele', 'Farfurii unică folosință', '50 buc', 15],
  ['altele', 'Șervețele', 'Pachet', 6],
  ['altele', 'Artificii (baterie)', '1 buc', 150],
  ['altele', 'Confetti / decor', 'Set', 20],
]

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const CATALOG = raw.map(([cat, name, size, price, pack]) => ({
  id: `${cat}-${slug(name)}-${slug(size)}`,
  cat,
  name,
  size,
  price,
  ...(pack ? { pack: { n: pack[0], price: pack[1] } } : {}),
}))

export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
