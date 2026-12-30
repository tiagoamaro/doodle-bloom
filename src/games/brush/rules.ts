const fruits = ['apple.webp', 'art/banana.webp', 'art/pear.svg', 'art/berry.svg', 'art/melon.svg']

export function pickSnacks(previous: readonly string[] = [], random = Math.random) {
  const pair: string[] = []
  for (let pet = 0; pet < 2; pet++) {
    const choices = fruits.filter((fruit) => fruit !== previous[pet] && !pair.includes(fruit))
    pair.push(choices[Math.floor(random() * choices.length)])
  }
  return pair
}
