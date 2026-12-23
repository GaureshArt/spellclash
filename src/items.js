// Tiny hand-drawn, palette-indexed inventory sprites.
const palette = {
  '#': '#170e2c',
  x: '#45213b',
  u: '#853948',
  b: '#b95932',
  o: '#f98934',
  y: '#ffc54a',
  l: '#fff391',
  w: '#fffce4',
  t: '#fff2c6',
  s: '#b68761',
  d: '#253760',
  n: '#646aa0',
  g: '#aebce3',
  c: '#6ce8ff',
  a: '#1da8ed',
  e: '#056cbb',
  v: '#7534ca',
  p: '#ba57ff',
  i: '#ff9eff',
  r: '#f52959',
  f: '#ff8180',
  m: '#a00752',
  h: '#63f5bc',
  k: '#19a892',
  j: '#415382',
}
const drawings = {
  gold: `
.....######.....
...##llllly##...
..#lyyyyyyyyo#..
.#lyyoooooyyob#.
.#lyoolllloyob#.
#lyyolwwyloyyob#
#lyyolyyylbyyob#
#lyyolyyylbyyob#
#lyyolyyylbyyob#
#lyyolllylbyyob#
#yyyoobbbboyyob#
.#yyyoooooyyob#.
.#oyyyyyyyyobb#.
..#oooooooobb#..
...##bbbbb##....
.....######.....`,
  gems: `
.......##.......
......#iw#..w...
.....#iwip#.ww..
....#iwippv#w...
...#wiipppvv#...
..#wiiippvvvx#..
.#wiiipppvvvxx#.
.#ipppppvvvvvx#.
..#iiippvvvxx#..
...#ippvvvxx#...
....#ppvvvx#....
..w..#pvvx#.....
.www..#vx#......
..w....##.......`,
  horse: `
...##....##.....
...#b#..#ob##...
...#ob##oobxx#..
..#byooooobxxx#.
..#yooboooobxx#.
..#oo#woobobuxx#
.#byo##oobbybux#
.#ooyooobbyybux#
#buyobbboyybuxx#
#sooyyyybbbbuux#
#t#sybb##obbuux#
#tssub#.#obbbux#
.#ssu#.#oobbbux#
..###..#obbbbux#
......#obbbbuux#
.....###########`,
  heal: `
.....######.....
.....#yobo#.....
....##bbbb##....
....#wggggn#....
....##cggn##....
.....#wddn#.....
....#wcdddn#....
...#wcffffmn#...
..#wcfrrfrrmn#..
..#gwrwwrwwru#..
..#gfrwwwwwrm#..
..#nrrrwwwrrm#..
..#nmrfrwrrmm#..
...#nmmfrrmm#...
....##gnnn##....
......####......`,
  fog: `
.............w..
.....###....www.
....#wcg##...w..
...#wcaaec#.....
...#wc#deec#....
....##..#ec#....
......###ac###..
....##wcaaeaac#.
...#wcaaec###eg#
..#wcaae#....##.
.#gcaae#..w.....
.#caee#..www....
..#aee##..w.....
...#geaacca#....
....##eeeed#....
......#####.....`,
  curse: `
.......###......
...####iyv##....
..#ppipvyppv##..
.#piiipvyvpppv#.
.#xpvppyyyvvxv#.
.#xxvvvvyvxxvv#.
.#g#xxxvv#xvvv#.
.#tg###x#vvyvv#.
.#gtggg#vyyyvv#.
.#tgngg#vyyvvx#.
.#gtgtg#vvvxxw#.
.#xgngg#vxxwwn#.
..#xxgg#xwwn##..
....#xx#wn##....
......####......`,
  shop: `
..############..
..#rrwwrrwwrr#..
.#frtwrrrwtrrf#.
.#frttrrrwtfru#.
#frrttrrrrttfru#
#rrrtttrrtttrrr#
#mmmssmmmmmssmm#
.##b########b##.
..#b#......#b#..
..#b#.cp.y.#b#..
..#b#apvbyo#b#..
.##yyyyyyyyyy##.
.#obbbbbbbbbbo#.
.#ubbbbyybbbbu#.
.#ubbbbbbbbbbu#.
.##############.`,
  map: `
...........###..
....###..##ll#..
..##lyy##ysll#..
.#lhhlysyshhl#..
.#lhhcyshhkyy#..
.#yylcyskkkyy#..
.#yllcayssyll#..
.#lhhlcysyryy#..
.#lhklcysrrry#..
.#lyycaysyryy#..
.#yycayysylyy#..
.#lccyyssylll#..
.#lyyyysyllyy#..
.#lls##syys##...
.#y##..##y#.....
.##......#......`,
}
function draw(rows) {
  const fills = {}
  rows
    .trim()
    .split('\n')
    .forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (palette[ch]) fills[ch] = (fills[ch] || '') + 'M' + x + ' ' + y + 'h1v1h-1Z'
      })
    )
  return (
    '<svg aria-hidden="true" class="pixel-item" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
    Object.entries(fills)
      .map(([key, path]) => '<path fill="' + palette[key] + '" d="' + path + '"/>')
      .join('') +
    '</svg>'
  )
}
export const items = Object.fromEntries(Object.entries(drawings).map(([key, value]) => [key, draw(value)]))
