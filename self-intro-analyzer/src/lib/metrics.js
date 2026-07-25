// Common filler words and disfluencies
const FILLER_WORDS = [
  'um', 'uh', 'uhh', 'umm', 'er', 'err', 'ah', 'ahh',
  'like', 'you know', 'i mean', 'kinda', 'kind of', 'sort of',
  'basically', 'literally', 'actually', 'so', 'right',
  'well', 'ok', 'okay', 'hmm', 'hm', 'mhm',
]

/**
 * Count words in a transcript.
 */
export function countWords(text) {
  if (!text) return 0
  return text.trim().split(/\s+/).filter(Boolean).length
}

/**
 * Count filler words in a transcript and return a breakdown.
 */
export function countFillers(text) {
  if (!text) return { total: 0, breakdown: {} }
  const lower = ` ${text.toLowerCase().replace(/[.,!?;:]/g, ' ')} `
  const breakdown = {}
  let total = 0
  for (const f of FILLER_WORDS) {
    // word boundary; multi-word phrases handled by padding
    const pattern = new RegExp(`\\b${f.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'g')
    const matches = lower.match(pattern)
    if (matches) {
      breakdown[f] = matches.length
      total += matches.length
    }
  }
  return { total, breakdown }
}

/**
 * Compute speaking pace in words per minute.
 */
export function wordsPerMinute(wordCount, durationSec) {
  if (!durationSec || durationSec <= 0) return 0
  return Math.round((wordCount / durationSec) * 60)
}

/**
 * Bucket a WPM score into a category and qualitative band.
 */
export function paceBand(wpm) {
  if (wpm === 0) return { label: 'N/A', tone: 'slate' }
  if (wpm < 110) return { label: 'Slow', tone: 'amber' }
  if (wpm <= 160) return { label: 'Ideal', tone: 'emerald' }
  if (wpm <= 190) return { label: 'Fast', tone: 'amber' }
  return { label: 'Very fast', tone: 'red' }
}

/**
 * Compose the delivery metrics object.
 */
export function computeDeliveryMetrics(transcript, durationSec) {
  const words = countWords(transcript)
  const wpm = wordsPerMinute(words, durationSec)
  const fillers = countFillers(transcript)
  return {
    words,
    durationSec,
    wpm,
    pace: paceBand(wpm),
    fillerCount: fillers.total,
    fillerBreakdown: fillers.breakdown,
  }
}
