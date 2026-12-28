import { tagDifficulty } from './difficulty.js'

// Enigmara asks riddles that must be typed. Each row carries the prompt, the
// answer, then any accepted aliases separated by "|". Answers are compared
// after normalisation, so case, spacing and surrounding punctuation never
// matter and every listed alias counts as correct.
// Format: prompt|answer|alias|alias…
const bank = {
  'Word riddles': `
I have keys but no locks, space but no room, and you can enter but not go inside. What am I?|keyboard
I speak without a mouth and hear without ears. I have no body, but come alive with wind. What am I?|echo
The more you take, the more you leave behind. What are they?|footsteps|footprints|steps
What has to be broken before you can use it?|egg|an egg
What has a head, a tail, but no body?|coin|a coin
What gets wetter the more it dries?|towel|a towel
What has many teeth but cannot bite?|comb|a comb
What goes up but never comes down?|age|your age
What begins with T, ends with T, and has T in it?|teapot|a teapot
What has one eye but cannot see?|needle|a needle
Which word becomes shorter when you add two letters to it?|short|shorter
What can travel around the world while staying in a corner?|stamp|a stamp
What has hands but cannot clap?|clock|a clock
What belongs to you but is used more by others?|name|your name
What has a neck but no head?|bottle|a bottle`,

  'Logic puzzles': `
What is the next number?  2, 6, 12, 20, 30, …|42
What is the next number?  1, 4, 9, 16, 25, …|36
What is the next number?  3, 6, 12, 24, …|48
What is the next number?  100, 81, 64, 49, …|36
What is the next number?  1, 2, 6, 24, 120, …|720
How many months have 28 days in a normal year?|12|twelve|all of them|all
A farmer has 15 sheep and all but 8 run away. How many are left?|8|eight
How many times does the digit 1 appear from 1 to 99?|20|twenty
If a dozen eggs cost 48 coins, how many coins do 3 eggs cost?|12|twelve
Two mages have 7 gems each and spend 3 each. How many gems are left between them?|8|eight
What is the smallest number divisible by both 6 and 8?|24|twenty-four|twenty four
Only one even number is prime. Which is it?|2|two
I am an odd number. Remove one letter and I become even. What am I?|seven|7
How many squares of any size are in a 3 by 3 grid?|14|fourteen
What is the next letter?  O, T, T, F, F, S, S, …|E|e
What is the next number?  2, 3, 5, 8, 13, …|21
How many cuts divide a cake into 8 equal pieces?|3|three
A clock reads 3:00. How many degrees are between its hands?|90|ninety|90 degrees
What is one third of one half of 60?|10|ten
What is the next number?  7, 14, 28, 56, …|112`,

  'Science & nature': `
What is the chemical symbol for gold?|Au
What gas do plants take in to make food?|carbon dioxide|CO2|carbon-dioxide
What planet is known as the Red Planet?|Mars
What is the largest planet in our solar system?|Jupiter
What force pulls objects towards the Earth?|gravity
What does H2O commonly mean?|water
Which blood cells carry oxygen?|red blood cells|red cells|erythrocytes
At what temperature does water boil at sea level in Celsius?|100|100C|100 degrees
Which organ pumps blood around the body?|heart|the heart
What is the hardest natural substance?|diamond
Which planet is famous for its bright rings?|Saturn
What is the chemical symbol for oxygen?|O
What do bees make from nectar?|honey
Which natural satellite orbits the Earth?|moon|the moon
What part of a plant absorbs water from the soil?|roots|root
What is the centre of an atom called?|nucleus`,

  'Codes & numbers': `
What is the Roman numeral for 100?|C
What is the Roman numeral for 9?|IX
Convert the binary number 1010 into decimal.|10|ten
What is the sum of the first five odd numbers?|25|twenty-five|twenty five
What is 4 cubed?|64|sixty-four|sixty four
What is π rounded to two decimal places?|3.14
How many degrees are in a circle?|360|360 degrees
What is the seventh prime number?|17|seventeen
What is 11 × 11?|121
What is the smallest perfect square greater than 50?|64|sixty-four|sixty four
In the sequence A1, B2, C3, what comes next?|D4|d4
What is the value of 5 factorial?|120
How many different letters are in the word "mystery"?|6|six
What is 2 to the power of 10?|1024
What is the sum of the angles of a quadrilateral?|360|360 degrees`,
}

// Lowercase, strip accents, punctuation and spacing so "  CO2 " and "co2"
// compare equal, and "Red Blood Cells!" matches "redbloodcells".
export const normalise = (text) =>
  String(text ?? '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '')

export const puzzleQuestions = tagDifficulty(
  Object.entries(bank).flatMap(([category, rows]) =>
    rows
      .trim()
      .split('\n')
      .map((row) => {
        const [prompt, answer, ...aliases] = row.split('|')
        return {
          category,
          prompt,
          answer,
          accept: [...new Set([answer, ...aliases].map(normalise))],
        }
      })
  )
)

export function typedMatch(puzzle, typed) {
  if (!puzzle || typeof typed !== 'string') return false
  const guess = normalise(typed)
  if (!guess) return false
  if (puzzle.accept.includes(guess)) return true
  // Typing "a keyboard" or "the moon" is just as correct as the bare word.
  const bare = guess.replace(/^(?:a|an|the)/, '')
  return bare.length > 0 && puzzle.accept.includes(bare)
}
