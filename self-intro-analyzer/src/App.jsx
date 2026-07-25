import { useEffect, useState } from 'react'
import Recorder from './components/Recorder'
import Scorecard from './components/Scorecard'
import { useRecorder } from './lib/useRecorder'
import { computeDeliveryMetrics } from './lib/metrics'
import { analyzeContent } from './lib/groq'

const API_KEY_STORAGE = 'sia.groq.apiKey'

export default function App() {
  const recorder = useRecorder()
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [content, setContent] = useState(null)
  const [analysisError, setAnalysisError] = useState(null)

  // Load saved API key
  useEffect(() => {
    try {
      const saved = localStorage.getItem(API_KEY_STORAGE)
      if (saved) setApiKey(saved)
    } catch {}
  }, [])

  const updateApiKey = (k) => {
    setApiKey(k)
    try {
      if (k) localStorage.setItem(API_KEY_STORAGE, k)
      else localStorage.removeItem(API_KEY_STORAGE)
    } catch {}
  }

  const delivery = recorder.transcript
    ? computeDeliveryMetrics(recorder.transcript, recorder.duration)
    : null

  const handleAnalyze = async () => {
    setAnalysisError(null)
    setContent(null)
    if (!recorder.transcript) {
      setAnalysisError('No transcript to analyze. Record audio first.')
      return
    }
    if (!apiKey) {
      setAnalysisError('Please add your Groq API key above.')
      return
    }
    setAnalyzing(true)
    try {
      const result = await analyzeContent(recorder.transcript, apiKey)
      setContent(result)
    } catch (e) {
      setAnalysisError(e.message || 'Analysis failed.')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleReset = () => {
    recorder.reset()
    setContent(null)
    setAnalysisError(null)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white font-bold">
            S
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-slate-900">
              AI Self-Introduction Analyzer
            </h1>
            <p className="text-xs text-slate-500">
              Get an objective scorecard of your 30-second intro
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* API key */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Groq API key</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Free at{' '}
                <a
                  href="https://console.groq.com/keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-600 hover:underline"
                >
                  console.groq.com/keys
                </a>
                . Stored only in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => updateApiKey(e.target.value)}
            placeholder="gsk_..."
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
          />
        </section>

        <Recorder {...recorder} />

        {/* Analyze button */}
        {recorder.transcript && (
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="font-semibold text-slate-900">Ready to analyze</h2>
                <p className="text-sm text-slate-500">
                  {recorder.transcript.split(/\s+/).filter(Boolean).length} words ·{' '}
                  {recorder.duration.toFixed(1)}s captured
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing || !apiKey}
                  className="px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium shadow-sm"
                >
                  {analyzing ? 'Analyzing…' : 'Analyze my intro'}
                </button>
              </div>
            </div>
            {!apiKey && (
              <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Add your Groq API key above to enable analysis.
              </p>
            )}
          </section>
        )}

        <Scorecard
          loading={analyzing}
          delivery={delivery}
          content={content}
          error={analysisError}
        />

        <footer className="text-center text-xs text-slate-400 py-6">
          Built with React, Vite, and the Web Speech + Groq APIs.
        </footer>
      </main>
    </div>
  )
}
