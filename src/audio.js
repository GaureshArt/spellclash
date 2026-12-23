let sound,
  enabled = localStorage.sound !== 'off'

const notes = {
  click: [440, 660],
  jump: [392, 523, 784],
  dice: [659, 523, 784, 988],
  join: [392, 494, 587, 784],
  ready: [523, 784],
  tick: [524],
  start: [1046, 1318],
  hit: [146, 98, 73],
  miss: [247, 196],
  cast: [523, 784, 1046, 1568],
  win: [523, 659, 784, 1046, 784, 1046, 1318],
  lose: [392, 349, 330, 262],
}
export function play(name) {
  if (!enabled || !window.AudioContext) return
  sound ||= new AudioContext()
  if (sound.state === 'suspended') sound.resume()
  notes[name].forEach((frequency, i) => {
    const oscillator = sound.createOscillator(),
      gain = sound.createGain()
    const at = sound.currentTime + i * (name === 'win' ? 0.11 : 0.063)
    oscillator.type = name === 'hit' ? 'sawtooth' : 'square'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.032, at)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.21)
    oscillator.connect(gain).connect(sound.destination)
    oscillator.start(at)
    oscillator.stop(at + 0.22)
  })
}
export const audioEnabled = () => enabled
export function toggleSound() {
  enabled = !enabled
  localStorage.sound = enabled ? 'on' : 'off'
  play('click')
}
