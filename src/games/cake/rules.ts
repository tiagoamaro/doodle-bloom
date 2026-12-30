export const layerCount = 4
export const pastries = ['Sponge', 'Waffle', 'Crêpe', 'Macaron'] as const
export const flavors = [
  'Strawberry',
  'Chocolate',
  'Banana',
  'Blueberry',
  'Mango',
  'Grape',
  'Kiwi',
  'Cherry',
  'Apple',
  'Carrot',
  'Coconut',
  'Lime',
  'Cookie',
  'Pineapple',
  'Peach',
  'Passion fruit',
  'Plum',
  'Pear',
] as const
export type Flavor = (typeof flavors)[number]
export type Pastry = (typeof pastries)[number]
export interface Layer {
  flavor: Flavor
  pastry: Pastry
}
export interface Cake {
  layers: Layer[]
  topping?: Flavor
}

export function add(cake: Cake, layer: Layer): Cake {
  if (cake.layers.length === layerCount) return { ...cake, topping: layer.flavor }
  return { layers: [...cake.layers, layer] }
}
export function undo(cake: Cake): Cake {
  return { layers: cake.topping ? cake.layers : cake.layers.slice(0, -1) }
}
