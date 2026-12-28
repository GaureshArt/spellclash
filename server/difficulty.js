const levels = ['easy', 'medium', 'hard']

function complexity(question) {
  const text = `${question.prompt} ${question.choices?.join(' ') ?? question.answer ?? ''}`
  const numbers = text.match(/\d+(?:\.\d+)?/g) ?? []
  const operations = text.match(/[×÷+−=/%^]/g) ?? []
  const longWords = text.match(/\b[a-z]{9,}\b/gi) ?? []
  return (
    text.length * 0.08 +
    numbers.length * 1.5 +
    operations.length * 2.5 +
    longWords.length * 0.6 +
    (question.category?.match(/logic|algorithm|sequence|fraction|geometry|codes|number/i) ? 3 : 0)
  )
}

// Rank questions within each topic so every topic has clearly labeled easy,
// medium, and hard picks while preserving a stable difficulty for each row.
export function tagDifficulty(questions) {
  const groups = new Map()
  for (const question of questions) {
    const group = groups.get(question.category) ?? []
    group.push(question)
    groups.set(question.category, group)
  }

  for (const group of groups.values()) {
    const ranked = [...group].sort((a, b) => complexity(a) - complexity(b))
    ranked.forEach((question, index) => {
      const tier = Math.min(levels.length - 1, Math.floor((index / ranked.length) * levels.length))
      question.difficulty = levels[tier]
    })
  }

  return questions
}
