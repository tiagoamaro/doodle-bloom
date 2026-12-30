export function find<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector)
  if (!element) throw new Error('Missing game element: ' + selector)
  return element
}

export const help = find<HTMLButtonElement>('#help')
export const reset = find<HTMLButtonElement>('#reset')
export const confetti = find('#confetti')
