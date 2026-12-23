// Pixel lettering for the title. The stepped outline and bevels are shared
// between glyphs so the entire word reads as a single carved sign.
const letters = {
  S: [
    '01111110',
    '11111111',
    '11100111',
    '11100000',
    '01111110',
    '00111111',
    '00000111',
    '11100111',
    '11111111',
    '01111110',
  ],
  P: [
    '11111110',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
    '11111110',
    '11111000',
    '11100000',
    '11100000',
    '11100000',
  ],
  E: [
    '1111111',
    '1111111',
    '1110000',
    '1110000',
    '1111110',
    '1111110',
    '1110000',
    '1110000',
    '1111111',
    '1111111',
  ],
  L: [
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1111111',
    '1111111',
  ],
  C: [
    '01111110',
    '11111111',
    '11100111',
    '11100000',
    '11100000',
    '11100000',
    '11100000',
    '11100111',
    '11111111',
    '01111110',
  ],
  A: [
    '00111100',
    '01111110',
    '11100111',
    '11100111',
    '11100111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
  ],
  H: [
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
  ],
}
export function wordmark() {
  const pixels = []
  let offset = 2
  for (const [i, char] of [...'SPELLCLASH'].entries()) {
    if (i === 5) offset += 2
    const glyph = letters[char]
    const arch = [2, 1, 1, 0, 0, 0, 0, 1, 1, 2][i]
    glyph.forEach((row, y) =>
      [...row].forEach((cell, x) => {
        if (cell === '1')
          pixels.push([
            offset + x,
            arch + 2 + y,
            i >= 5,
            y,
            glyph[y + 1]?.[x] !== '1',
            glyph[y - 1]?.[x] !== '1',
          ])
      })
    )
    offset += glyph[0].length + 1
  }
  const paths = {}
  function pixel(color, x, y, w = 1, h = 1) {
    paths[color] = (paths[color] || '') + 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z'
  }
  for (const [x, y] of pixels) {
    pixel('#101331', x - 1.5, y - 1, 4, 5.75)
    pixel('#101331', x - 1, y - 1.5, 3, 6.75)
  }
  for (const [x, y, gold] of pixels) {
    pixel(gold ? '#8e3933' : '#414dac', x, y + 1, 1, 1.75)
    pixel(gold ? '#da6026' : '#7588e5', x, y + 0.75, 1, 1.2)
  }
  for (const [x, y, gold, row, bottom, top] of pixels) {
    const col = gold ? ['#ffed7d', '#ffce33', '#ffad1c'] : ['#fffef2', '#eafaff', '#b7e6ff']
    pixel(col[row < 4 ? 0 : row < 8 ? 1 : 2], x, y, 1.02, 1.02)
    if (bottom) pixel(gold ? '#f5821c' : '#85c3f6', x, y + 0.6, 1, 0.4)
    if (top) pixel(gold ? '#fff7af' : '#ffffff', x, y, 1, 0.45)
  }
  return (
    '<svg class="logo" role="img" aria-label="Spell Clash" viewBox="0 0 ' +
    (offset + 2) +
    ' 18" shape-rendering="crispEdges">' +
    Object.entries(paths)
      .map(([fill, d]) => '<path fill="' + fill + '" d="' + d + '"/>')
      .join('') +
    '</svg>'
  )
}

const icons = {
  volume:
    'M1 6H4V5H5V4H6V3H8V13H6V12H5V11H4V10H1ZM10 5H11V6H12V10H11V11H10V9H11V7H10ZM12 2H13V3H14V5H15V11H14V13H13V14H12V12H13V10H14V6H13V4H12Z',
  muted:
    'M1 6H4V5H5V4H6V3H8V13H6V12H5V11H4V10H1ZM10 6H11V7H12V8H13V7H14V6H15V8H14V9H15V11H14V10H13V9H12V10H11V11H10V9H11V8H10Z',
  help: 'M5 1H11V2H13V4H14V7H13V8H11V9H10V11H7V8H8V7H10V6H11V4H10V3H6V4H5V6H2V3H3V2H5ZM7 13H10V15H7Z',
  dice: 'M3 1H13V2H14V3H15V13H14V14H13V15H3V14H2V13H1V3H2V2H3ZM4 4V6H6V4ZM10 4V6H12V4ZM7 7V9H9V7ZM4 10V12H6V10ZM10 10V12H12V10Z',
  swords:
    'M1 1H4V2H5V3H6V4H7V5H8V6H9V7H10V8H11V9H12V8H13V7H14V8H15V9H14V10H13V11H14V12H15V15H12V14H11V13H10V14H9V15H8V14H7V13H8V12H9V11H8V10H7V9H6V8H5V7H4V6H3V5H2V4H1ZM15 1V4H14V5H13V6H12V7H11V6H10V5H9V4H10V3H11V2H12V1ZM1 7H3V8H4V9H5V10H6V11H7V12H6V13H5V14H4V15H1V12H2V11H3V10H2V9H1Z',
  join: 'M6 1H14V15H6V12H8V13H12V3H8V4H6ZM1 7H6V5H7V6H8V7H9V8H10V9H9V10H8V11H6V9H1Z',
  bot: 'M7 1H9V4H13V5H14V7H16V11H14V13H13V14H3V13H2V11H0V7H2V5H3V4H7ZM4 6V12H12V6ZM5 8H7V10H5ZM9 8H11V10H9Z',
  back: 'M8 1H10V3H9V4H8V5H7V6H6V7H15V9H6V10H7V11H8V12H9V13H10V15H8V14H7V13H6V12H5V11H4V10H3V9H2V7H3V6H4V5H5V4H6V3H7V2H8Z',
  copy: 'M5 1H15V11H13V3H5ZM1 5H11V15H1ZM3 7V13H9V7Z',
  close: 'M2 2H5V4H7V6H9V4H11V2H14V5H12V7H10V9H12V11H14V14H11V12H9V10H7V12H5V14H2V11H4V9H6V7H4V5H2Z',
  heart: 'M2 2H7V4H9V2H14V4H16V9H14V11H12V13H10V15H6V13H4V11H2V9H0V4H2Z',
  star: 'M7 0H9V4H10V6H12V7H16V9H12V10H10V12H9V16H7V12H6V10H4V9H0V7H4V6H6V4H7Z',
  check:
    'M1 7H3V8H4V9H5V10H6V9H7V8H8V7H9V6H10V5H11V4H12V3H13V2H15V5H14V6H13V7H12V8H11V9H10V10H9V11H8V12H7V13H6V14H5V13H4V12H3V11H2V10H1Z',
}
export const icon = (name) =>
  '<svg class="icon ' +
  name +
  '" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill-rule="evenodd" fill="currentColor" d="' +
  icons[name] +
  '"/></svg>'
export const avatar = (red = false) =>
  '<img alt="" class="avatar ' + (red ? 'red' : '') + '" src="/favicon.svg">'
