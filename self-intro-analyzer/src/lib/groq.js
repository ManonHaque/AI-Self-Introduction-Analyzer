// Groq LLM client for content analysis.
// Uses the OpenAI-compatible chat completions endpoint hosted by Groq.
// Get a free API key at https://console.groq.com/keys

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = 'llama-3.3-70b-versatile'

const SYSTEM_PROMPT = `You are an expert communication coach. A user has recorded a 30-second spoken self-introduction.

Analyze the transcript and return ONLY a JSON object with this exact shape:
{
  "grammar":        { "score": 0-100, "feedback": "one short sentence" },
  "vocabulary":     { "score": 0-100, "feedback": "one short sentence" },
  "structure":      { "score": 0-100, "feedback": "one short sentence" },
  "confidence":     { "score": 0-100, "feedback": "one short sentence" },
  "clarity":        { "score": 0-100, "feedback": "one short sentence" },
  "overall":        0-100,
  "summary":        "one paragraph (2-3 sentences) of overall feedback",
  "improvements":   ["actionable tip 1", "actionable tip 2", "actionable tip 3"]
}

Rules:
- Scores are integers 0-100.
- Feedback must be specific to the transcript, not generic.
- "structure" measures whether the intro has a clear opening (name/who), middle (what you do/strengths), and close (intent/goal).
- "confidence" is inferred from phrasing, hedging, and specificity — not from audio.
- If the transcript is empty or too short, return the lowest scores and explain in summary.
- Output ONLY the JSON. No prose, no markdown fences.`

/**
 * Send a transcript to Groq for content analysis.
 * @param {string} transcript
 * @param {string} apiKey - Groq API key
 * @param {string} [model] - model id
 * @returns {Promise<object>} parsed analysis
 */
export async function analyzeContent(transcript, apiKey, model = DEFAULT_MODEL) {
  if (!apiKey) throw new Error('Missing Groq API key. Add it in the settings above.')
  if (!transcript || transcript.trim().length < 5) {
    throw new Error('Transcript is empty. Record or upload audio first.')
  }

  const body = {
    model,
    temperature: 0.4,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Here is the transcript of a 30-second self-introduction:\n\n"""${transcript.trim()}"""`,
      },
    ],
  }

  const res = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`Groq API ${res.status}: ${errText || res.statusText}`)
  }

  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content) throw new Error('Groq returned an empty response.')

  try {
    return JSON.parse(content)
  } catch {
    throw new Error('Failed to parse Groq response as JSON.')
  }
}
