import { sportsCity, cities } from '../shared/map.js'
import { rivals } from '../shared/encounters.js'
import { exploration } from './explore.js'
import '@fontsource/jersey-10/latin.css'
import '@fontsource/pixelify-sans/latin-600.css'
import './style.css'
import { io } from 'socket.io-client'
import { createWorld } from './world.js'
import { avatar, icon, wordmark } from './art.js'
import { play, toggleSound, audioEnabled } from './audio.js'

const $ = (selector) => document.querySelector(selector)
const app = $('#app'),
  modal = $('dialog'),
  nav = $('nav')
// Vercel mounts this function under /api/socket-io; the regular Node server
// (local or Render) uses Socket.IO's default /socket.io path.
const socket = io(location.origin, {
  path: import.meta.env.VITE_SOCKET_PATH || '/socket.io',
  transports: import.meta.env.VITE_SOCKET_PATH ? ['websocket'] : ['polling', 'websocket'],
  reconnection: true,
})
const world = createWorld(hit)
const logo = wordmark()
const pick = (items) => items[Math.floor(Math.random() * items.length)]
const randomName = () =>
  pick([
    'Rune',
    'Storm',
    'Pixel',
    'Star',
    'Ember',
    'Frost',
    'Moon',
    'Thunder',
    'Aero',
    'Arcane',
    'Nova',
    'Sky',
  ]) +
  pick(['Fox', 'Mage', 'Wolf', 'Knight', 'Bear', 'Owl', 'Finch', 'Lynx', 'Spark', 'Blade', 'Drake', 'Panda'])
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const invite = new URL(location.href).searchParams.get('room')?.toUpperCase() || ''
let name = localStorage.player || randomName()
let code = invite,
  joining = !!code
let game,
  ends,
  toastTimer,
  pending,
  lastSecond,
  session = JSON.parse(sessionStorage.duel || 'null')
if (session && invite && session.code !== invite) session = null
const button = (action, label, symbol = '', style = 'gold') =>
  '<button type="button" class="btn ' +
  style +
  '" data-action="' +
  action +
  '">' +
  (symbol ? icon(symbol) : '') +
  label +
  '</button>'
const square = (action, label, symbol) =>
  '<button class="square" data-action="' +
  action +
  '" title="' +
  label +
  '" aria-label="' +
  label +
  '">' +
  icon(symbol) +
  '</button>'
const panel = (content, cls = '') =>
  '<section class="panel ' + cls + '"><i></i><i></i><i></i><i></i>' + content + '</section>'
const brand =
  '<header>' +
  icon('star') +
  logo +
  icon('star') +
  '<div class="subtitle"><b></b>TRIVIA DUEL<b></b></div></header>'

const realm = exploration(socket, { panel, button, esc, toast, copy })

function toast(message) {
  const t = $('#toast')
  t.textContent = message
  t.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600)
}
function controls() {
  nav.innerHTML =
    (game || realm.active
      ? square('leave', 'Leave party', 'back')
      : '<div class="status ' +
        (socket.connected ? 'online' : '') +
        '"><span></span>' +
        (socket.connected ? 'Online' : 'Connecting') +
        '</div>') +
    '<div>' +
    square('sound', audioEnabled() ? 'Mute sound' : 'Enable sound', audioEnabled() ? 'volume' : 'muted') +
    (!game ? square('help', 'How to play', 'help') : '') +
    '</div>'
}
function home() {
  const field =
    '<label for="name">Your name</label><div class="field">' +
    avatar(joining) +
    '<input id="name" autocomplete="nickname" maxlength="14" placeholder="Enter name" value="' +
    esc(name) +
    '">' +
    '<button class="roll" title="Random name" aria-label="Random name" data-action="roll">' +
    icon('dice') +
    '</button></div>'
  const menu = joining
    ? field +
      '<label for="code">Party code</label><div class="field"><input id="code" autocomplete="off" autocapitalize="characters" maxlength="6" placeholder="6-character code" value="' +
      esc(code) +
      '"></div>' +
      button('enter', 'Join Party', 'join') +
      button('back', 'Back', 'back', 'plain')
    : field +
      button('public', 'Enter World', 'swords') +
      '<div class="party-buttons">' +
      button('create', 'Create Party', '', 'violet') +
      button('join', 'Join Party', 'join', 'violet') +
      '</div>' +
      button('practice', 'Practice vs Bot', 'bot', 'plain')
  return brand + panel(menu, 'menu')
}
function hud() {
  return (
    '<div class="hud">' +
    game.players
      .map(({ name, hp }, i) => {
        const showHit = !game.healed && game.phase === 'result' && game.attacker === 1 - i
        return (
          '<div class="player">' +
          (i === 1 && game.rival
            ? '<span class="badge ' + game.rival + '">' + avatar() + '</span>'
            : avatar(i)) +
          '<div class="player-info"><div>' +
          esc(name) +
          (game.me === i ? ' <small>YOU</small>' : '') +
          '</div><div class="hearts">' +
          Array.from(
            { length: Math.max(5, hp) },
            (_, n) =>
              '<span class="' +
              (showHit && n === hp ? 'damage' : n >= hp ? 'lost' : '') +
              '">' +
              icon('heart') +
              '</span>'
          ).join('') +
          '</div>' +
          (game.me === i ? itemTray() : '') +
          '</div></div>'
        )
      })
      .join('') +
    '</div>'
  )
}
function typedField(q, reveal, locked, chosen) {
  const shown = typeof chosen === 'string' ? chosen : ''
  const disabled = locked || reveal || q.blackout
  return (
    '<form class="riddle" data-riddle>' +
    '<input id="riddle" name="riddle" autocomplete="off" autocapitalize="off"' +
    ' spellcheck="false" maxlength="64" placeholder="' +
    (q.blackout ? 'Blackout • answer locked' : 'Type your answer…') +
    '"' +
    (disabled ? ' disabled value="' + esc(shown) + '"' : '') +
    '>' +
    '<button class="btn gold" type="submit"' +
    (disabled ? ' disabled' : '') +
    '>' +
    icon('check') +
    'Cast' +
    '</button>' +
    '</form>' +
    (reveal ? '<p class="riddle-answer">Answer: <b>' + esc(q.answer || '') + '</b></p>' : '')
  )
}
function submitRiddle(form) {
  const input = form.querySelector('#riddle')
  const text = input.value.trim()
  if (!text) return input.focus()
  if (
    game?.phase !== 'question' ||
    game.paused ||
    game.question?.blackout ||
    !socket.connected ||
    game.players[game.me].pick !== null ||
    modal.open
  )
    return
  input.disabled = true
  const cast = form.querySelector('button')
  if (cast) cast.disabled = true
  play('click')
  socket.emit('answer', { text, id: game.id })
}
function itemTray() {
  const inventory = game.inventory || {}
  const queued = game.queuedItems || {}
  const names = { heal: 'Golden Heart', fog: 'Blackout', curse: 'Screw You' }
  const buttons = Object.keys(names)
    .filter((key) => inventory[key] || queued[key])
    .map(
      (key) =>
        '<button type="button" class="duel-item ' +
        (queued[key] ? 'queued' : '') +
        '" data-action="use-item" data-item="' +
        key +
        '" ' +
        (!inventory[key] ? 'disabled' : '') +
        '><b>' +
        names[key] +
        '</b><small>' +
        (queued[key] ? 'Queued for next round' : key === 'heal' ? 'Gain 1 HP now' : 'Use next round') +
        '</small></button>'
    )
    .join('')
  return buttons ? '<div class="duel-items">' + buttons + '</div>' : ''
}
function fight() {
  const { me, phase, round, players, attacker, question: q } = game
  if (phase === 'countdown') return hud() + '<div class="count"><span>Get ready</span><strong></strong></div>'
  const reveal = phase === 'result',
    chosen = players[me].pick,
    locked = chosen !== null
  const feedback =
    attacker === null
      ? players.every((p) => p.pick !== null)
        ? 'Both missed!'
        : 'Time’s up!'
      : attacker === me
        ? 'You cast a spell!'
        : 'Opponent strikes!'
  const typed = !!q.typed
  const answers = typed
    ? typedField(q, reveal, locked, chosen)
    : q.options
        .map((answer, i) => {
          if (answer === null)
            return (
              '<button class="answer hidden-pick" data-pick="' +
              i +
              '" disabled>' +
              (q.blackout ? 'Blackout • 2s' : 'Hidden by mist') +
              '</button>'
            )
          const state = reveal && i === q.correct ? 'right' : chosen === i ? 'wrong' : ''
          return (
            '<button data-pick="' +
            i +
            '" class="answer ' +
            state +
            '" ' +
            (locked || reveal ? 'disabled' : '') +
            '><kbd>' +
            (state ? icon(state === 'right' ? 'check' : 'close') : i + 1) +
            '</kbd>' +
            esc(answer) +
            '</button>'
          )
        })
        .join('')
  return (
    hud() +
    panel(
      '<div class="bar"><span>Round ' +
        round +
        '</span><b class="difficulty ' +
        esc(q.difficulty || 'medium') +
        '">' +
        esc(q.category) +
        ' <small>' +
        esc((q.difficulty || 'medium').toUpperCase()) +
        '</small></b><span id="seconds"></span></div><div class="timer"><div></div></div>' +
        '<h2>' +
        esc(q.prompt) +
        '</h2><div class="answers">' +
        answers +
        '</div><div class="feedback" aria-live="polite">' +
        (reveal
          ? game.healed
            ? 'Life potion restored 1 HP!'
            : feedback
          : locked
            ? 'Miss! Waiting for opponent…'
            : typed
              ? 'Type your answer'
              : 'Choose an answer') +
        '</div>',
      'quiz'
    )
  )
}
function finish() {
  const { players, me, winner } = game
  const won = winner === me
  return panel(
    '<div class="big">' +
      icon(won ? 'star' : 'swords') +
      '</div><h1>' +
      (won ? 'Victory!' : 'Defeat!') +
      '</h1>' +
      '<p>' +
      esc(players[winner].name) +
      ' won in ' +
      game.round +
      ' rounds' +
      (game.code === 'practice'
        ? ''
        : players[1].bot
          ? won
            ? '<br>+' + (rivals[game.rival]?.gold ?? 5) + ' gold'
            : ''
          : won
            ? '<br>+2 gems • +5 gold'
            : '<br>+5 gold') +
      '</p><div class="score">' +
      avatar() +
      players[0].hp +
      ' HP <span>–</span> ' +
      players[1].hp +
      ' HP' +
      avatar(true) +
      '</div>' +
      (players[me].ready
        ? '<div class="waiting">Waiting for opponent…</div>'
        : button('ready', players[1].bot ? 'Play Again' : 'Rematch', 'swords')) +
      (game.code === 'practice'
        ? button('exit', 'Main Menu', 'back', 'plain')
        : button('return', 'Return to World', 'back', 'plain')),
    'finish'
  )
}

function render(entering = true) {
  controls()
  const fighting = game && game.phase !== 'over'
  app.className = game?.phase || 'home'
  world.setState(!!fighting, game?.winner ?? null, rivals[game?.rival]?.palette)
  app.innerHTML = !game ? home() : game.phase === 'over' ? finish() : fight()
  if (game?.phase === 'question' && game.question?.typed) {
    const field = $('#riddle')
    // Keep focus across re-renders so a typed answer is never interrupted.
    if (field && !field.disabled && !field.value) field.focus({ preventScroll: true })
  }
  if (!entering) app.classList.add('still')
  if (game && (!socket.connected || game.paused)) {
    app.insertAdjacentHTML(
      'beforeend',
      '<div class="pause">' +
        panel(
          '<h2>' +
            (!socket.connected ? 'Reconnecting…' : 'Opponent disconnected') +
            '</h2><p>Waiting to resume the duel…</p>' +
            button('exit', 'Main Menu', 'back', 'plain')
        ) +
        '</div>'
    )
  }
  clock()
}
function hit(i) {
  play('hit')
  $('.damage')?.classList.add('lost')
  const el = document.createElement('div')
  el.className = 'damage-number side' + i
  el.textContent = '−1'
  app.append(el)
  setTimeout(() => el.remove(), 1000)
}
function clock() {
  if (!game || game.paused || !socket.connected) return
  const remaining = Math.max(0, ends - performance.now())
  const sec = Math.ceil(remaining / 1000)
  if (game.phase === 'countdown') {
    if (sec !== lastSecond || !$('.count strong').textContent) {
      $('.count strong').textContent = sec || 'GO!'
      $('.count strong').animate([{ scale: 1.35 }, { scale: 1 }], { duration: 250 })
      if (sec !== lastSecond) play('tick')
    }
  } else if (game.phase === 'question' || game.phase === 'result') {
    const percent = game.phase === 'question' ? remaining / game.duration : 0
    $('#seconds').textContent = game.phase === 'question' ? sec + 's' : '–'
    $('.timer div').style.transform = 'scaleX(' + percent + ')'
    $('.timer').classList.toggle('urgent', percent < 0.25)
    if (game.phase === 'question' && sec <= 3 && sec !== lastSecond) play('tick')
  }
  lastSecond = sec
}
setInterval(clock, 50)

function hideMap() {
  realm.stop()
  document.body.classList.remove('in-world')
}
function reset(message) {
  hideMap()
  sessionStorage.removeItem('duel')
  game = session = null
  joining = pending = false
  code = ''
  history.replaceState(null, '', location.pathname)
  modal.close()
  render()
  if (message) toast(message)
}
socket.on('connect', () => {
  controls()
  if (session) socket.emit('enter', session)
})
socket.on('explore', (data) => {
  if (data.code === 'practice') return
  modal.close()
  game = null
  document.body.classList.add('in-world')
  realm.show(data)
  controls()
})
socket.on('disconnect', () => {
  if (realm.active) {
    toast('Reconnecting…')
    modal.close()
    return
  }
  pending = false
  render(false)
})
socket.on('notice', (message) => {
  pending = false
  modal.close()
  toast(message)
})
socket.on('closed', reset)
socket.on('joined', (data) => {
  session = data
  sessionStorage.duel = JSON.stringify(data)
  history.replaceState(null, '', location.pathname)
  pending = false
})
socket.on('state', (state) => {
  if (realm.active) hideMap()
  const previous = game
  game = state
  ends = performance.now() + state.left
  const changed = previous?.id !== game.id
  if (changed) modal.close()
  if (changed && game.phase === 'question') play('start')
  if (game.phase === 'result' && changed && game.attacker !== null) {
    play('cast')
    world.attack(game.attacker)
  } else if (
    game.phase === 'question' &&
    game.players[game.me].pick !== null &&
    previous?.players[game.me].pick === null
  )
    play('miss')
  else if (changed && game.phase === 'over') play(game.me === game.winner ? 'win' : 'lose')
  render(changed && game.phase !== 'result')
})
function answer(option) {
  if (
    game?.phase !== 'question' ||
    game.paused ||
    !socket.connected ||
    game.players[game.me].pick !== null ||
    modal.open
  )
    return
  const btn = $('[data-pick="' + option + '"]')
  if (btn.disabled) return
  document.querySelectorAll('.answer').forEach((b) => (b.disabled = true))
  btn.classList.add('chosen')
  play('click')
  socket.emit('answer', { option, id: game.id })
}
function dialog(leaving) {
  modal.innerHTML = panel(
    leaving
      ? '<h2>Leave ' +
          (realm.active ? 'world' : 'duel') +
          '?</h2><p>' +
          (realm.active
            ? 'Your current gems and position will reset.'
            : 'This will end the duel for both players.') +
          '</p>' +
          button(game && game.code !== 'practice' ? 'return' : 'exit', 'Leave', 'back') +
          button('dismiss', 'Stay', '', 'plain')
      : '<h2>How to play</h2><p>Enter the public world or share a private party code. Tap to move or use WASD. Get close to a mage to offer a duel. Tap a local with crossed swords to practice, or approach a striped stall to shop.</p><p>You each have <b>5 HP</b>. The first correct answer casts a spell and deals 1 damage.</p><p>Pick once per question in <b>30 seconds</b>. Tap an answer or press 1–4. If both miss, no damage.</p><p>Win 2 gems per duel. Fly free with F or spend gems on plane trips from the map.</p>' +
          button('dismiss', 'Got It', 'check')
  )
  modal.showModal()
}
async function copy(value, label) {
  try {
    await navigator.clipboard.writeText(value)
    toast(label + ' copied!')
    play('ready')
  } catch {
    modal.innerHTML = panel(
      '<h2>' +
        label +
        '</h2><input readonly class="manual" value="' +
        esc(value) +
        '">' +
        button('dismiss', 'Done', 'check')
    )
    modal.showModal()
    $('.manual').select()
    if (document.execCommand('copy')) {
      modal.close()
      toast(label + ' copied!')
    }
  }
}

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-riddle]')
  if (!form) return
  e.preventDefault()
  submitRiddle(form)
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'name') name = e.target.value
  if (e.target.id === 'code') code = e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
})
document.addEventListener('click', (e) => {
  const target = e.target.closest('button')
  if (!target) return
  const { action, mage, pick } = target.dataset
  if (mage !== undefined) {
    world.jump(+mage)
    play('jump')
    return
  }
  if (pick !== undefined) return answer(+pick)
  if (action === 'use-item') {
    if (socket.connected) socket.emit('useItem', target.dataset.item)
    return
  }
  if (realm.active) realm.act(action)
  if (action !== 'sound') play(action === 'roll' ? 'dice' : action === 'ready' ? 'ready' : 'click')
  switch (action) {
    case 'roll':
      $('#name').value = name = randomName()
      target.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 350 })
      world.jump(joining ? 1 : 0)
      break
    case 'sound':
      toggleSound()
      controls()
      break
    case 'help':
      dialog(false)
      break
    case 'dismiss':
      modal.close()
      break
    case 'join':
      joining = true
      render()
      $('#code').focus()
      break
    case 'back':
      joining = false
      code = ''
      history.replaceState(null, '', location.pathname)
      render()
      break
    case 'public':
    case 'create':
    case 'practice':
    case 'enter':
      if (!name.trim()) {
        $('#name').focus()
        return toast('Choose a name first.')
      }
      if (joining && code.length !== 6) {
        $('#code').focus()
        return toast('Enter the 6-character party code.')
      }
      if (!socket.connected) return toast('Connecting to the server…')
      if (pending || session) return
      localStorage.player = name = name.trim()
      if (action === 'practice') {
        pending = true
        socket.emit('enter', { name, mode: action })
      } else {
        modal.dataset.mode = action === 'enter' ? 'join' : action
        modal.innerHTML = panel(
          '<h2>Choose your city</h2><p>Start together to duel right away, or meet up across the map.</p>' +
            button('highkeep', 'Cipherhold', 'star') +
            button('neon', 'Axiomoria', 'star', 'violet') +
            button('sports', cities[sportsCity].name + ' · Sports', 'star') +
            button('dismiss', 'Back', 'back', 'plain')
        )
        modal.showModal()
      }
      break
    case 'highkeep':
    case 'sports':
    case 'neon':
      if (!socket.connected || pending || session) return
      pending = true
      modal.close()
      socket.emit('enter', {
        name,
        mode: modal.dataset.mode,
        code,
        city: { highkeep: 1, neon: 2, sports: sportsCity }[action],
      })
      break
    case 'return':
      modal.close()
      socket.emit('return')
      break
    case 'ready':
      if (socket.connected) socket.emit('ready')
      break
    case 'leave':
      dialog(true)
      break
    case 'exit':
      if (socket.connected) socket.emit('leave')
      reset()
      break
  }
})
document.addEventListener('keydown', (e) => {
  if (modal.open || e.repeat || realm.active) return
  // The riddle field owns its keys, including Enter and the digits.
  if (e.target.id === 'riddle') {
    if (e.key === 'Enter') {
      e.preventDefault()
      submitRiddle(e.target.closest('[data-riddle]'))
    }
    return
  }
  if (e.key === 'Enter' && e.target.matches('input'))
    $('[data-action="' + (joining ? 'enter' : 'public') + '"]').click()
  if (e.key === 'Escape' && joining && !game && !realm.active) $('[data-action=back]').click()
  if (/^[1-4]$/.test(e.key)) answer(+e.key - 1)
})
render()
