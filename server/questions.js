import { mathQuestions } from './mathematics.js'
import { computerQuestions } from './computing.js'
import { puzzleQuestions, typedMatch } from './puzzles.js'

// Each row contains the prompt, correct answer, then three distractors.
// The deck and the order of the choices are shuffled independently.
const bank = {
  Science: `
Which planet has the shortest day?|Jupiter|Earth|Venus|Mars
What gas makes up most of Earth's air?|Nitrogen|Oxygen|Carbon dioxide|Hydrogen
Which metal is liquid at 20°C?|Mercury|Lead|Aluminum|Tin
Which part of an atom has a negative charge?|Electron|Neutron|Proton|Nucleus
Which planet lies between Saturn and Neptune?|Uranus|Jupiter|Mars|Venus
What is the chemical symbol for potassium?|K|P|Pt|Po
What type of energy does a moving object have due to motion?|Kinetic|Potential|Chemical|Nuclear
Which color of visible light has the longest wavelength?|Red|Violet|Green|Blue
Which rocky planet has the hottest surface?|Venus|Mercury|Mars|Earth
What does a light-year measure?|Distance|Time|Brightness|Speed
Which layer of Earth lies just below the crust?|Mantle|Outer core|Inner core|Atmosphere
Which of these sounds has the highest pitch?|880 Hz|110 Hz|440 Hz|220 Hz
What is dry ice made of?|Carbon dioxide|Nitrogen|Water|Helium
Which two planets have no moons?|Mercury & Venus|Venus & Mars|Mars & Neptune|Mercury & Mars
Which element is a diamond made of?|Carbon|Silicon|Calcium|Iron
Which of these has the lowest pH?|Lemon juice|Tap water|Milk|Soapy water
What keeps a satellite in orbit around Earth?|Gravity|Magnetism|Air pressure|Friction
What is the brightest star in Earth's night sky?|Sirius|Polaris|Vega|Betelgeuse
Which particle determines an element's atomic number?|Proton|Electron|Neutron|Photon
Which wave cannot travel through a vacuum?|Sound|Radio|Light|Microwave`,
  Geography: `
Which country is home to the city of Florence?|Italy|Spain|France|Portugal
What is the capital of Australia?|Canberra|Melbourne|Sydney|Perth
Which river flows through Budapest?|Danube|Rhine|Seine|Thames
Which of these countries has no coastline?|Bolivia|Peru|Ecuador|Chile
Which ocean contains the Mariana Trench?|Pacific|Atlantic|Indian|Arctic
Which mountain range runs along western South America?|Andes|Alps|Rockies|Himalayas
Which country is home to the ancient city of Petra?|Jordan|Turkey|Egypt|Greece
Which capital sits on the River Seine?|Paris|Rome|Vienna|Berlin
Which is the world's largest hot desert?|Sahara|Gobi|Kalahari|Arabian
The Strait of Gibraltar separates Spain from which country?|Morocco|Algeria|Italy|Tunisia
What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver
Which island is south of India?|Sri Lanka|Borneo|Cuba|Taiwan
Mount Kilimanjaro is in which country?|Tanzania|Kenya|Egypt|Ethiopia
Which country shares a land border with Portugal?|Spain|France|Italy|Morocco
Which of these cities is closest to the equator?|Singapore|Tokyo|Cairo|Sydney
Which country is home to Machu Picchu?|Peru|Mexico|Brazil|Chile
What is the largest island in the Mediterranean?|Sicily|Cyprus|Crete|Sardinia
Which country has a maple leaf on its flag?|Canada|Denmark|Ireland|Switzerland
Which continent contains the South Pole?|Antarctica|Australia|South America|Africa
Which sea lies between northeast Africa and Arabia?|Red Sea|Black Sea|Baltic Sea|Caspian Sea`,
  Nature: `
Which mammal is capable of true powered flight?|Bat|Flying squirrel|Sugar glider|Lemur
How many hearts does an octopus have?|3|1|2|4
What is the largest organ of the human body?|Skin|Liver|Heart|Brain
Which of these animals is a marsupial?|Koala|Panda|Sloth|Otter
Which vitamin can your skin make in sunlight?|Vitamin D|Vitamin A|Vitamin C|Vitamin K
What are the tiny pores on plant leaves called?|Stomata|Petals|Pollen|Roots
Which of these animals lays eggs?|Platypus|Dolphin|Seal|Armadillo
Which blood cells help fight infection?|White cells|Red cells|Platelets|Fat cells
Bamboo belongs to which plant family?|Grasses|Palms|Ferns|Pines
What is the largest living species of fish?|Whale shark|Blue whale|Great white|Giant manta ray
Which part of the eye controls how much light enters?|Iris|Retina|Lens|Cornea
Which of these is an arachnid?|Scorpion|Beetle|Centipede|Ant
What gives most leaves their green color?|Chlorophyll|Glucose|Melanin|Starch
Which of these birds cannot fly?|Emu|Puffin|Flamingo|Peacock
Which animal uses echolocation to hunt underwater?|Dolphin|Sea turtle|Penguin|Sea horse
Which of these is a type of fungus?|Yeast|Moss|Kelp|Fern
Which human bone is the longest?|Femur|Tibia|Humerus|Radius
Which organ produces insulin?|Pancreas|Liver|Stomach|Kidney
What is a group of lions called?|Pride|Pack|Herd|Flock
Which of these creatures has blue blood?|Horseshoe crab|Frog|Clownfish|Lizard`,
  'Quick thinking': `
A spell costs 15 mana. How many can you cast with 100 mana?|6|5|7|8
What comes next?  2, 6, 12, 20, …|30|28|32|36
What is 15% of 200?|30|15|25|35
You pass the runner in second place. Where are you now?|Second|First|Third|Fourth
Which of these numbers is prime?|37|39|51|27
What is the smaller angle between clock hands at 3:00?|90°|60°|120°|45°
How many edges does a cube have?|12|6|8|16
What is three quarters of 60?|45|40|48|42
Which fraction is the largest?|5/6|3/4|2/3|7/10
What comes next?  1, 1, 2, 3, 5, 8, …|13|11|12|16
How many minutes are in 2.5 hours?|150|125|180|135
A square has area 49. What is its perimeter?|28|14|21|36
What is the sum of the interior angles of a pentagon?|540°|360°|720°|450°
Which is equal to 0.125?|1/8|1/4|1/5|1/12
If today is Friday, what day is it in 10 days?|Monday|Tuesday|Sunday|Wednesday
How many diagonals does a rectangle have?|2|4|6|8
What is the only even prime number?|2|0|4|6
A 40-coin wand is 25% off. What do you pay?|30|10|25|35
A dozen eggs cost 36 coins. What do 8 eggs cost?|24|18|28|32
Which is the square root of 225?|15|25|14|16`,
  'Arts & words': `
Who painted The Starry Night?|Van Gogh|Monet|Picasso|Dalí
Which instrument typically has 88 keys?|Piano|Violin|Flute|Harp
Which word is a palindrome?|Level|Magic|Moon|River
Who wrote the play Macbeth?|Shakespeare|Dickens|Homer|Twain
What does the prefix “bi-” mean?|Two|One|Three|Many
Which language gave English the word “karaoke”?|Japanese|Korean|French|Spanish
Which word is an anagram of LISTEN?|Silent|Little|Invest|Listed
Which instrument is in the brass family?|Trombone|Clarinet|Oboe|Bassoon
Which of these means the opposite of “scarce”?|Abundant|Rare|Limited|Sparse
Who wrote Pride and Prejudice?|Jane Austen|Mary Shelley|Virginia Woolf|Emily Brontë
What is a word that imitates a sound called?|Onomatopoeia|Metaphor|Hyperbole|Simile
What does “forte” mean in music?|Loud|Slow|Soft|Fast
Which art form uses folded paper?|Origami|Bonsai|Haiku|Kabuki
Who painted the ceiling of the Sistine Chapel?|Michelangelo|Raphael|Da Vinci|Rembrandt
What is the traditional syllable pattern of an English haiku?|5–7–5|7–5–7|5–5–7|7–7–5
Which novel features Captain Ahab?|Moby-Dick|Treasure Island|Dracula|The Odyssey
Which word means “lasting for a very short time”?|Fleeting|Endless|Eternal|Frequent
Which mark goes above the n in “señor”?|Tilde|Umlaut|Cedilla|Apostrophe
Which of these is a woodwind instrument?|Saxophone|Trumpet|Viola|Tuba
Who composed The Four Seasons?|Vivaldi|Mozart|Beethoven|Bach`,
  'World & play': `
In chess, which piece moves in an L shape?|Knight|Bishop|Rook|Queen
How many rings are in the Olympic symbol?|5|4|6|7
Which country gifted the Statue of Liberty to the US?|France|Spain|Italy|Britain
Which civilization built the Colosseum?|Roman|Greek|Egyptian|Persian
Which came first?|Steam engine|Telephone|Airplane|Radio
Which ancient civilization used hieroglyphs along the Nile?|Egyptians|Vikings|Incas|Aztecs
Which board game uses black and white stones on a grid?|Go|Chess|Backgammon|Scrabble
Which sport uses the term “love” for zero?|Tennis|Golf|Cricket|Baseball
In Greek myth, who carried the sky on his shoulders?|Atlas|Hermes|Apollo|Ares
What is the Roman numeral for 50?|L|C|D|X
What does the C in CPU stand for?|Central|Computer|Control|Core
How many bits make up one byte?|8|4|16|32
Which country is the birthplace of the ancient Olympic Games?|Greece|Italy|Egypt|China
In what year did humans first walk on the Moon?|1969|1961|1972|1957
What was the name of the first artificial Earth satellite?|Sputnik 1|Voyager 1|Apollo 11|Vostok 1
Which sport uses a shuttlecock?|Badminton|Squash|Table tennis|Volleyball
How many individual tiles are on a chessboard?|64|48|81|72
Which mythical creature is reborn from its ashes?|Phoenix|Griffin|Basilisk|Hydra
What is the currency of Japan?|Yen|Won|Yuan|Baht
In Norse myth, who wields the hammer Mjölnir?|Thor|Loki|Odin|Freyr`,
}

const rows = (categories) =>
  Object.entries(categories).flatMap(([category, list]) =>
    list
      .trim()
      .split('\n')
      .map((row) => {
        const [prompt, ...choices] = row.split('|')
        return { category, prompt, choices }
      })
  )

export const questions = rows(bank)
// City indexes in shared/map.js. Duels fought in these cities draw only on the
// matching deck; everywhere else uses the mixed bank above.
export const mathCity = 2
export const computerCity = 1
// Enigmara asks riddles that players type instead of choosing an option.
export const puzzleCity = 3
const decks = new Map([
  [mathCity, mathQuestions],
  [computerCity, computerQuestions],
  [puzzleCity, puzzleQuestions],
])

function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export const isTyped = (city) => city === puzzleCity

export function createDeck(city) {
  const source = decks.get(city) ?? questions
  const typed = isTyped(city)
  let deck = []
  return () => {
    if (!deck.length) deck = shuffle(source)
    const row = deck.pop()
    if (typed) return { category: row.category, prompt: row.prompt, answer: row.answer, accept: row.accept }
    const { category, prompt, choices } = row
    const options = shuffle(choices)
    return { category, prompt, options, correct: options.indexOf(choices[0]) }
  }
}

export { typedMatch }

export function riddle() {
  const a = 13 + Math.floor(Math.random() * 15),
    b = 4 + Math.floor(Math.random() * 6),
    c = 13 + Math.floor(Math.random() * 16)
  const value = a * b - c
  const choices = shuffle([value, value + b, value - 4, value + 7])
  return {
    category: 'Riddle curse',
    prompt: 'What is ' + a + ' × ' + b + ' − ' + c + '?',
    options: choices.map(String),
    correct: choices.indexOf(value),
  }
}

function choiceQuestion(category, prompt, correct, distractors) {
  const options = shuffle([correct, ...distractors])
  return { category, prompt, options, correct: options.indexOf(correct) }
}

// Screw You keeps the city's subject deck: math, computing, typed riddles, or
// the shared world deck each get a harder question in the same style.
export function harderQuestion(city) {
  if (city === mathCity) {
    const a = 18 + Math.floor(Math.random() * 13)
    const b = 7 + Math.floor(Math.random() * 6)
    const c = 4 + Math.floor(Math.random() * 9)
    const answer = a * b - c * 2
    return choiceQuestion('Advanced arithmetic', `What is ${a} × ${b} − (${c} × 2)?`, String(answer), [
      String(answer + c), String(answer - 2), String(a * (b - 2) - c),
    ])
  }
  if (city === computerCity) {
    return choiceQuestion(
      'Algorithms • hard',
      'A sorted list has 1,024 items. At most how many checks does binary search need?',
      '11',
      ['9', '10', '32']
    )
  }
  if (city === puzzleCity) {
    const a = 16 + Math.floor(Math.random() * 15)
    const b = 6 + Math.floor(Math.random() * 8)
    const c = 17 + Math.floor(Math.random() * 19)
    const answer = a * b - c
    return {
      category: 'Vault riddle • hard',
      prompt: `A rune asks: (${a} × ${b}) − ${c}. Type the number.`,
      answer: String(answer),
      accept: [String(answer)],
    }
  }
  const a = 36 + Math.floor(Math.random() * 25)
  const b = 12 + Math.floor(Math.random() * 15)
  const answer = a * 3 - b * 2
  return choiceQuestion('World logic • hard', `A caravan travels ${a} leagues three times, then turns back ${b} leagues twice. How far from its start?`, String(answer), [
    String(answer + b), String(a + b * 2), String(answer - b),
  ])
}
