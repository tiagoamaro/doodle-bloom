export const themes = [
  'Pirate',
  'Mermaid',
  'Unicorn',
  'Cake',
  'Fashion',
  'Astronaut',
  'Royalty',
  'Dinosaur',
]
export const items = [
  'hat',
  'necklace',
  'shirt',
  'gloves',
  'pants',
  'skirt',
  'boots',
  'glasses',
  'sunglasses',
] as const
export type Item = (typeof items)[number]
export type Outfit = Partial<Record<Item, number>>
const alternative: Partial<Record<Item, Item>> = {
  pants: 'skirt',
  skirt: 'pants',
  glasses: 'sunglasses',
  sunglasses: 'glasses',
}
export function wear(outfit: Outfit, item: Item, theme: number) {
  const next = { ...outfit }
  const other = alternative[item]
  if (other) delete next[other]
  if (next[item] === theme) delete next[item]
  else next[item] = theme
  return next
}
