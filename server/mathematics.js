import { tagDifficulty } from './difficulty.js'

// Axiomoria keeps its own deck, so duels fought in the arithmetic city draw
// only on mathematics. Every row is unmatched by the general bank in
// server/questions.js, which keeps decks separate rather than merely ordered.
// Format matches that file: prompt, correct answer, then three distractors.
const bank = {
  'Mental arithmetic': `
What is 7 × 8?|56|48|64|54
What is 144 ÷ 12?|12|11|14|16
What is 9² ?|81|72|99|18
What is 13 + 28?|41|31|42|45
What is 75 − 38?|37|43|33|47
What is 25% of 80?|20|25|16|32
What is 6 × 7 + 8?|50|48|56|42
What is the square root of 169?|13|12|14|23
Which is the largest?|7/8|3/4|2/3|5/8
What is 1000 − 457?|543|557|443|553
What is 12 × 12?|144|124|132|154
What is 45 + 67?|112|102|122|111
What is 81 ÷ 9?|9|8|7|11
What is 5³ ?|125|75|15|115
What is half of 46?|23|24|26|21
What is 3/4 of 80?|60|55|70|64
What is 17 × 3?|51|47|57|41
What is 256 − 128?|128|132|118|138
What is 2⁵ ?|32|25|64|16
What is 90 ÷ 5?|18|16|15|20
What is 39 + 47 + 14?|100|99|101|96
What is 100 − 6 × 9?|46|54|846|36
What is 8 × 9 − 7?|65|62|72|56
What is the sum of the first five whole numbers 1 to 5?|15|10|20|25
What is 60% of 250?|150|125|175|140`,

  Fractions: `
Which fraction is equal to 0.75?|3/4|2/3|4/5|7/9
What is 1/2 + 1/4?|3/4|2/6|1/6|2/4
Which fraction is the smallest?|1/5|1/3|1/2|1/4
What is 2/3 of 9?|6|4|5|3
What is 1/3 + 1/6?|1/2|2/9|1/9|2/6
Which decimal equals 1/8?|0.125|0.18|0.25|0.80
What is 5/6 − 1/3?|1/2|4/3|6/9|1/3
Which fraction is greater than 1/2?|5/8|3/8|2/5|1/3
What is 0.5 written as a fraction in lowest terms?|1/2|2/3|5/10|1/5
What is 3/5 of 50?|30|25|35|20
Which is equal to 0.2?|1/5|1/2|2/5|1/20
What is 7/8 − 3/8?|1/2|4/16|3/8|1/4
Which pair of fractions is equal?|1/2 and 4/8|1/3 and 3/4|2/5 and 3/5|1/4 and 1/8
What is 1/4 of 1/2?|1/8|1/6|2/8|1/4
How many eighths make one half?|4|2|8|6
What is 9/3 written as a whole number?|3|9|2|6
Which fraction has the same value as 2/4?|3/6|2/3|3/4|4/8
What is 11/4 written as a mixed number?|2¾|1¾|3¼|2¼
What is 2 1/2 + 1 1/2?|4|3|3½|5
What is 1/10 expressed as a percentage?|10%|1%|0.1%|20%`,

  Percentages: `
What is 10% of 350?|35|30|45|350
What is 20% of 150?|30|15|45|20
A 200-coin wand is 15% off. What do you pay?|170|185|150|180
What is 50% of 72?|36|34|38|42
What percent of 40 is 10?|25%|10%|40%|4%
What is 5% of 600?|30|60|50|35
What is 200% of 15?|30|20|45|2
What is 1% of 900?|9|90|0.9|19
A price rises from 50 to 60 coins. What is the increase?|20%|10%|15%|25%
What is 25% of 96?|24|26|32|18
If you pay 45 coins after a 10% discount, what was the original price?|50|45|55|48
What is 12.5% of 80?|10|8|12|16
What is 75% of 48?|36|32|42|30
Half of a number is 18. What is 25% of that number?|9|18|36|12
What is 300% of 20?|60|23|40|80
Which is the same as 3/4 written as a percent?|75%|34%|43%|80%
What is 15% of 40?|6|4|8|5
A 90-coin robe keeps 20% of its price. How much do you save?|18|20|15|9
What is 40% of 250?|100|90|125|80
What is 1.5 written as a percentage?|150%|15%|1.5%|105%`,

  'Geometry & shapes': `
How many faces does a cube have?|6|8|12|4
A triangle with three equal sides is called what?|Equilateral|Isosceles|Scalene|Right
What is the perimeter of a square with side 9?|36|18|81|27
A right angle measures how many degrees?|90|45|180|360
What is the area of a rectangle 5 by 8?|40|26|13|48
How many degrees are in the angles of a triangle added together?|180|90|360|270
What do we call a shape with six sides?|Hexagon|Pentagon|Octagon|Heptagon
What is the diameter of a circle with radius 7?|14|7|21|49
What is the circumference formula using diameter?|π × d|π × r²|2 × π × r²|d ÷ π
How many vertices does a square pyramid have?|5|4|6|8
What is the volume of a cube with side 3?|27|9|18|12
How many right angles does a rectangle have?|4|2|3|0
What is the area of a triangle with base 10 and height 6?|30|60|16|40
Which shape has no straight sides?|Circle|Square|Triangle|Pentagon
A straight line angle measures how many degrees?|180|90|270|360
How many sides does a decagon have?|10|8|12|6
What is the radius of a circle with diameter 30?|15|30|60|7.5
Which of these is a quadrilateral?|Trapezium|Triangle|Hexagon|Circle
What is the sum of the interior angles of a quadrilateral?|360°|180°|270°|540°
What shape is a stop sign?|Octagon|Hexagon|Square|Pentagon`,

  'Patterns & sequences': `
What comes next?  3, 6, 9, 12, …|15|14|16|18
What comes next?  1, 4, 9, 16, …|25|20|24|36
What comes next?  2, 4, 8, 16, …|32|24|30|64
What comes next?  100, 90, 80, 70, …|60|50|75|65
What comes next?  2, 2, 4, 6, 10, 16, …|26|22|24|32
What comes next?  5, 10, 20, 40, …|80|50|60|100
What comes next?  1, 8, 27, 64, …|125|81|100|216
What comes next?  20, 17, 14, 11, …|8|9|7|10
What comes next?  2, 3, 5, 7, 11, …|13|12|14|15
What comes next?  3, 9, 27, 81, …|243|162|324|108
What comes next?  1, 3, 6, 10, 15, …|21|20|18|25
What comes next?  64, 32, 16, 8, …|4|2|6|12
What is the rule of 4, 7, 10, 13?|Add 3|Add 4|Double|Subtract 3
What comes next?  2, 5, 11, 23, …|47|46|35|44
What comes next?  9, 18, 27, 36, …|45|44|48|54
What comes next?  50, 45, 40, 35, …|30|25|20|32
Which number does not belong?  2, 4, 7, 8|7|2|4|8
What comes next?  1, 2, 6, 24, …|120|48|96|60
What comes next?  A, C, E, G, …|I|H|J|K
What's the missing count?  5, 8, _, 14, 17|11|10|12|13`,

  'Logic & riddles': `
A farmer has 12 sheep and all but 9 run away. How many stay?|9|12|3|0
What comes once in a minute, twice in a moment, never in a thousand years?|The letter m|The letter e|A second|The letter a
A spell deals 2 damage and costs 3 gems. How many gems buy 10 damage?|15|12|20|9
How many months of the year have 28 days?|All twelve|One|Three|Two
A bat and a ball cost 110 coins. The bat costs 100 more than the ball. What does the ball cost?|5|10|55|1
If today is Tuesday, what day is it in 10 days?|Friday|Thursday|Saturday|Monday
What weighs more: 1 kg of feathers or 1 kg of iron?|They are equal|Feathers|Iron|It varies
How many times does the digit 9 appear from 1 to 100?|20|19|11|10
If five mages cast five spells in five minutes, how long do 25 mages need to cast 25?|5 minutes|25 minutes|125 minutes|1 minute
What is the smallest prime number?|2|1|3|0
Which number is neither positive, negative nor prime?|0|1|2|−1
How many cuts make 8 equal pieces of a cake?|3|2|4|8
A clock shows 3:00. What is the smaller angle between its hands?|90°|60°|120°|45°
Which is heaviest: a stone, a feather, or a pound of leather?|A pound of leather|A stone|A feather|They differ by shape
What number when doubled and added to 6 gives 20?|7|8|10|14
How many squares are in a 2 by 2 grid of squares?|5|4|6|8
Two mages each have 3 spells. If each casts one, how many are left together?|4|2|6|3
What is the next letter?  Z, X, V, T, …|R|S|U|Q
Which is more: a third of 30 or a quarter of 40?|They are equal|A third of 30|A quarter of 40|Cannot tell
Split 24 gems between 3 mages equally. How many each?|8|6|9|12
A snail climbs 3 units by day and slips 2 by night. In how many days does it reach 10 units?|8|10|5|7`,
}

export const mathQuestions = tagDifficulty(
  Object.entries(bank).flatMap(([category, rows]) =>
    rows
      .trim()
      .split('\n')
      .map((row) => {
        const [prompt, ...choices] = row.split('|')
        return { category, prompt, choices }
      })
  )
)
