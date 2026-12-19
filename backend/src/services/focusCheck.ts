import type { FocusResult } from "../types.ts"

// Zitian Hint: use d3:2b, a small model that answers yes/no questions about
// images and fits on an 8 GB machine. Install Ollama 0.40.9 or later, then run:
// ollama pull d3:2b
// How to call it: https://docs.ollama.com/capabilities/decision
export const MODEL = "d3:2b"

export const describeScreenshot = (goal: string) =>
  `The person declared they are working on: ${goal}. The image is a screenshot of their screen.`

export const ON_TASK_QUESTION = {
  type: "noul",
  instructions: "Is this screen part of doing the declared task?",
  criteria: {
    true: "This screen is part of doing the declared task, or helps with it.",
    false: "This screen has nothing to do with the declared task.",
  },
}

export const checkFocus = async (
  screenshot: Buffer,
  goal: string
): Promise<FocusResult> => {
  const response = await fetch("http://localhost:11434/v1/systemone", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      state: describeScreenshot(goal),
      images: [screenshot.toString("base64")],
      questions: { onTask: ON_TASK_QUESTION },
    }),
  })
  if (!response.ok) {
    throw new Error(`Focus check failed: ${await response.text()}`)
  }

  const data: { answers: { onTask: { noul: number } } } = await response.json()
  return { onTask: data.answers.onTask.noul >= 0.5 }
}
