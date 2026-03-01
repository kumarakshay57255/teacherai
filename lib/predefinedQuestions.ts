// Predefined questions organized by subject
// These questions will be shown as suggestions after AI responses

export interface PredefinedQuestion {
  text: string
  icon?: string
}

// Subject-specific questions
const subjectQuestions: Record<string, PredefinedQuestion[]> = {
  mathematics: [
    { text: "Can you explain this with an example?", icon: "💡" },
    { text: "What are the steps to solve this?", icon: "📝" },
    { text: "Can you show me a shortcut method?", icon: "⚡" },
    { text: "Give me a practice problem", icon: "✏️" },
    { text: "What formulas should I remember?", icon: "📐" },
    { text: "Where do we use this in real life?", icon: "🌍" },
  ],
  maths: [
    { text: "Can you explain this with an example?", icon: "💡" },
    { text: "What are the steps to solve this?", icon: "📝" },
    { text: "Can you show me a shortcut method?", icon: "⚡" },
    { text: "Give me a practice problem", icon: "✏️" },
    { text: "What formulas should I remember?", icon: "📐" },
    { text: "Where do we use this in real life?", icon: "🌍" },
  ],
  math: [
    { text: "Can you explain this with an example?", icon: "💡" },
    { text: "What are the steps to solve this?", icon: "📝" },
    { text: "Can you show me a shortcut method?", icon: "⚡" },
    { text: "Give me a practice problem", icon: "✏️" },
    { text: "What formulas should I remember?", icon: "📐" },
    { text: "Where do we use this in real life?", icon: "🌍" },
  ],
  science: [
    { text: "Can you explain this concept simply?", icon: "💡" },
    { text: "What is the scientific principle behind this?", icon: "🔬" },
    { text: "Give me a real-world example", icon: "🌍" },
    { text: "What experiments can demonstrate this?", icon: "🧪" },
    { text: "How does this relate to other topics?", icon: "🔗" },
    { text: "What are the key terms I should know?", icon: "📚" },
  ],
  physics: [
    { text: "Can you derive this formula?", icon: "📝" },
    { text: "Explain with a diagram", icon: "📊" },
    { text: "Give me a numerical problem", icon: "🔢" },
    { text: "What are the units and dimensions?", icon: "📏" },
    { text: "Show me real-life applications", icon: "🌍" },
    { text: "What are common mistakes to avoid?", icon: "⚠️" },
  ],
  chemistry: [
    { text: "Can you explain the reaction mechanism?", icon: "⚗️" },
    { text: "What are the properties of this element?", icon: "🧪" },
    { text: "Balance this equation for me", icon: "⚖️" },
    { text: "Explain with molecular structure", icon: "🔬" },
    { text: "What are the applications?", icon: "🏭" },
    { text: "Give me memory tricks for this", icon: "🧠" },
  ],
  biology: [
    { text: "Can you explain this process step by step?", icon: "📝" },
    { text: "What is the function of this organ/cell?", icon: "🫀" },
    { text: "How does this relate to human body?", icon: "🧬" },
    { text: "Give me a diagram explanation", icon: "📊" },
    { text: "What diseases are related to this?", icon: "🏥" },
    { text: "Explain the importance of this", icon: "💡" },
  ],
  english: [
    { text: "Can you explain the grammar rule?", icon: "📖" },
    { text: "Give me example sentences", icon: "✍️" },
    { text: "What are synonyms for this word?", icon: "📚" },
    { text: "How do I use this in writing?", icon: "📝" },
    { text: "Explain the meaning of this phrase", icon: "💬" },
    { text: "Check my sentence for errors", icon: "✅" },
  ],
  hindi: [
    { text: "इसका अर्थ समझाइए", icon: "📖" },
    { text: "इसका वाक्य में प्रयोग बताइए", icon: "✍️" },
    { text: "व्याकरण नियम समझाइए", icon: "📝" },
    { text: "पर्यायवाची शब्द बताइए", icon: "📚" },
    { text: "इसका मुहावरा क्या है?", icon: "💬" },
    { text: "शुद्ध वर्तनी बताइए", icon: "✅" },
  ],
  history: [
    { text: "When did this event happen?", icon: "📅" },
    { text: "What were the causes?", icon: "🔍" },
    { text: "What were the effects?", icon: "📊" },
    { text: "Who were the key figures?", icon: "👤" },
    { text: "Explain the significance", icon: "⭐" },
    { text: "Compare with another event", icon: "⚖️" },
  ],
  geography: [
    { text: "Where is this located?", icon: "📍" },
    { text: "What is the climate like?", icon: "🌤️" },
    { text: "Explain the geographical features", icon: "🏔️" },
    { text: "What resources are found here?", icon: "💎" },
    { text: "How does this affect people?", icon: "👥" },
    { text: "Show on map", icon: "🗺️" },
  ],
  computer: [
    { text: "Can you show me the code?", icon: "💻" },
    { text: "Explain step by step", icon: "📝" },
    { text: "What are the advantages?", icon: "✅" },
    { text: "Give me a practical example", icon: "🔧" },
    { text: "What are the key terms?", icon: "📚" },
    { text: "How is this used in real world?", icon: "🌍" },
  ],
  economics: [
    { text: "Explain with a graph", icon: "📈" },
    { text: "Give me a real-world example", icon: "🌍" },
    { text: "What are the factors affecting this?", icon: "🔍" },
    { text: "How does this impact economy?", icon: "💰" },
    { text: "Compare different theories", icon: "⚖️" },
    { text: "What are the key terms?", icon: "📚" },
  ],
  social: [
    { text: "Explain the concept simply", icon: "💡" },
    { text: "Give me examples from India", icon: "🇮🇳" },
    { text: "What are the important dates?", icon: "📅" },
    { text: "Who were the key people?", icon: "👤" },
    { text: "Why is this important?", icon: "⭐" },
    { text: "How does this affect society?", icon: "👥" },
  ],
}

// Default questions for any subject
const defaultQuestions: PredefinedQuestion[] = [
  { text: "Can you explain this in simple words?", icon: "💡" },
  { text: "Give me an example", icon: "📝" },
  { text: "What are the key points to remember?", icon: "⭐" },
  { text: "How is this used in real life?", icon: "🌍" },
  { text: "Can you summarize this topic?", icon: "📋" },
  { text: "What should I study next?", icon: "📚" },
]

// Topic-specific questions that override or add to subject questions
const topicQuestions: Record<string, PredefinedQuestion[]> = {
  // Mathematics topics
  "algebra": [
    { text: "How do I solve for x?", icon: "❓" },
    { text: "Explain linear equations", icon: "📐" },
    { text: "What is factorization?", icon: "🔢" },
  ],
  "geometry": [
    { text: "Explain the theorem with diagram", icon: "📊" },
    { text: "How do I calculate area?", icon: "📐" },
    { text: "What are the properties of this shape?", icon: "🔷" },
  ],
  "trigonometry": [
    { text: "Show me the trigonometric ratios", icon: "📐" },
    { text: "How to remember sin, cos, tan values?", icon: "🧠" },
    { text: "Solve a triangle problem", icon: "📊" },
  ],
  "calculus": [
    { text: "Explain differentiation step by step", icon: "📝" },
    { text: "What is the integration formula?", icon: "∫" },
    { text: "When do we use limits?", icon: "📈" },
  ],
  // Physics topics
  "mechanics": [
    { text: "Explain Newton's laws", icon: "🍎" },
    { text: "How to solve force problems?", icon: "💪" },
    { text: "What is the formula for motion?", icon: "🏃" },
  ],
  "electricity": [
    { text: "Explain Ohm's law", icon: "⚡" },
    { text: "How to solve circuit problems?", icon: "🔌" },
    { text: "What is the difference between AC and DC?", icon: "🔋" },
  ],
  "optics": [
    { text: "Explain reflection and refraction", icon: "🔦" },
    { text: "How do lenses work?", icon: "🔍" },
    { text: "Draw a ray diagram", icon: "📊" },
  ],
  // Chemistry topics
  "organic chemistry": [
    { text: "What are functional groups?", icon: "🧪" },
    { text: "Explain naming conventions", icon: "📝" },
    { text: "Show me the reaction mechanism", icon: "⚗️" },
  ],
  "periodic table": [
    { text: "Explain periodic trends", icon: "📊" },
    { text: "Properties of this group?", icon: "📋" },
    { text: "Memory tricks for elements", icon: "🧠" },
  ],
  // Biology topics
  "cell biology": [
    { text: "Explain cell structure", icon: "🔬" },
    { text: "What is the function of mitochondria?", icon: "⚡" },
    { text: "Difference between plant and animal cell?", icon: "🌱" },
  ],
  "genetics": [
    { text: "Explain DNA structure", icon: "🧬" },
    { text: "What is a Punnett square?", icon: "📊" },
    { text: "How does inheritance work?", icon: "👨‍👩‍👧" },
  ],
}

/**
 * Get predefined questions based on subject and topic
 * @param subjectName - The name of the subject
 * @param topicName - The name of the topic (optional)
 * @returns Array of predefined questions
 */
export function getPredefinedQuestions(
  subjectName: string,
  topicName?: string
): PredefinedQuestion[] {
  const lowerSubject = subjectName.toLowerCase()
  const lowerTopic = topicName?.toLowerCase() || ""

  // Start with subject-specific questions or defaults
  let questions: PredefinedQuestion[] = []

  // Find matching subject questions
  for (const [key, value] of Object.entries(subjectQuestions)) {
    if (lowerSubject.includes(key) || key.includes(lowerSubject)) {
      questions = [...value]
      break
    }
  }

  // If no subject match, use default
  if (questions.length === 0) {
    questions = [...defaultQuestions]
  }

  // Check for topic-specific questions
  for (const [key, value] of Object.entries(topicQuestions)) {
    if (lowerTopic.includes(key) || key.includes(lowerTopic)) {
      // Add topic questions at the beginning
      questions = [...value, ...questions]
      break
    }
  }

  // Return unique questions (max 6)
  const uniqueQuestions = questions.filter(
    (q, index, self) => index === self.findIndex((t) => t.text === q.text)
  )

  return uniqueQuestions.slice(0, 6)
}

/**
 * Get a random subset of questions
 * @param questions - Array of questions
 * @param count - Number of questions to return
 * @returns Random subset of questions
 */
export function getRandomQuestions(
  questions: PredefinedQuestion[],
  count: number = 3
): PredefinedQuestion[] {
  const shuffled = [...questions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
