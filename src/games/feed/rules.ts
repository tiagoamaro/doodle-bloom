const menu = [
  { animal: 'Bunny', portrait: 'bunny', food: 'carrot', name: 'Carrot' },
  { animal: 'Monkey', portrait: 'monkey', food: 'banana', name: 'Banana' },
  { animal: 'Panda', portrait: 'panda', food: 'bamboo', name: 'Bamboo' },
  { animal: 'Chick', portrait: 'chick', food: 'corn', name: 'Corn' },
  { animal: 'Koala', portrait: 'koala', food: 'eucalyptus', name: 'Eucalyptus' },
] as const
export type Food = (typeof menu)[number]['food']
function shuffled<T>(list: readonly T[], random: () => number) {
  const copy = list.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function create(random = Math.random) {
  const meals = shuffled(menu, random).map((item) => {
    const other = menu.filter((m) => m !== item).map((m) => m.food)
    const choices = shuffled([item.food, ...shuffled(other, random).slice(0, 2)], random)
    return { ...item, choices }
  })
  return { meals, index: 0, done: false }
}
export type Round = ReturnType<typeof create>
export function feed(s: Round, food: Food) {
  if (s.done || s.meals[s.index].food !== food) return false
  s.index++
  s.done = s.index === s.meals.length
  return true
}
