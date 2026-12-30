export function starIcon(i: number) {
  const stars = [
    [[30, 22]],
    [
      [17, 22],
      [43, 22],
    ],
    [
      [30, 12],
      [17, 32],
      [43, 32],
    ],
    [
      [18, 12],
      [42, 12],
      [18, 32],
      [42, 32],
    ],
    [
      [10, 12],
      [30, 12],
      [50, 12],
      [20, 32],
      [40, 32],
    ],
  ][i]
  return (
    '<svg viewBox="0 0 60 44" aria-hidden="true">' +
    stars
      .map(
        ([x, y]) =>
          '<path transform="translate(' +
          x +
          ' ' +
          y +
          ') scale(' +
          [1.85, 1.3, 1, 1, 0.92][i] +
          ')" d="M0 -10 3 -4 10 -3 5 2 6 9 0 6 -6 9 -5 2 -10 -3 -3 -4Z"/>',
      )
      .join('') +
    '</svg>'
  )
}
