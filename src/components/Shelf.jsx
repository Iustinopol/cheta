import { CATALOG } from '../catalog.js'
import ProductArt from './ProductArt.jsx'

// Raft decorativ cu câteva sticle, pentru ecranele de start
const PICK = ['Moët & Chandon', 'Absolut', 'Ursus', 'Aperol', "Jack Daniel's", 'Coca-Cola', 'Veuve Clicquot Brut', 'Heineken', 'Jägermeister']
const ITEMS = PICK.map((n) => CATALOG.find((i) => i.name === n)).filter(Boolean)
const SIZES = [150, 140, 104, 128, 132, 140, 150, 104, 132]

export default function Shelf() {
  return (
    <div className="shelf" aria-hidden="true">
      {ITEMS.map((it, i) => (
        <ProductArt key={it.id} item={it} size={SIZES[i % SIZES.length]} />
      ))}
    </div>
  )
}
