import { useRef } from 'react'

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec))
  return `${String(s).padStart(2, '0')}s`
}

export default function Recorder({
  status,
  error,
  transcript,
  partialTranscript,
  audioURL,
  duration,
  sttSupported,
  startRecording,
  stopRecording,
  handleUpload,
  reset,
  MAX_DURATION_MS,
}) {
  const fileInputRef = useRef(null)
  const isRecording = status === 'recording'
  const hasResult = status === 'done' || status === 'processing'
  const remaining = Math.max(0, Math.ceil((MAX_DURATION_MS / 1000) - duration))
  const pct = Math.min(100, (duration / (MAX_DURATION_MS / 1000)) * 100)

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
      <header className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900">
          Record or upload a self-introduction
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Up to 30 seconds. Speak naturally — introduce who you are, what you do, and what you're looking for.
        </p>
      </header>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            <span className="w-3 h-3 rounded-full bg-white" />
            Start recording
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium shadow-sm pulse-rec transition focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
          >
            <span className="w-3 h-3 rounded-sm bg-white" />
            Stop recording
          </button>
        )}

        <span className="text-slate-400 text-sm">or</span>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium transition focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Upload audio
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mp3,audio/mpeg,audio/mp4,audio/m4a,audio/wav,audio/x-wav,audio/webm,.mp3,.m4a,.wav,.webm"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleUpload(f)
            e.target.value = ''
          }}
        />
      </div>

      {/* Live indicator */}
      <div className="mt-6 flex items-center gap-3">
        <div
          className={`relative w-3 h-3 rounded-full ${
            isRecording ? 'bg-red-500 pulse-rec' : 'bg-slate-300'
          }`}
        />
        <span className="text-sm font-medium text-slate-700 tabular-nums">
          {formatTime(duration)} / 30s
        </span>
        {isRecording && (
          <span className="text-xs text-slate-500">{remaining}s remaining</span>
        )}
      </div>

      {/* Progress bar */}
      <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${isRecording ? 'bg-red-400' : 'bg-brand-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STT warning */}
      {!sttSupported && (
        <div className="mt-4 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          Heads up: live speech-to-text only works in <b>Chrome</b> or <b>Edge</b>.
          Audio capture still works — you'll see duration and playback.
        </div>
      )}

      {/* Audio playback */}
      {audioURL && (
        <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Your recording
            </span>
            <button
              type="button"
              onClick={reset}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              Reset
            </button>
          </div>
          <audio src={audioURL} controls className="w-full" />
        </div>
      )}

      {/* Transcript preview */}
      {(transcript || partialTranscript) && (
        <div className="mt-6">
          <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500 mb-2">
            Live transcript
          </h3>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm leading-relaxed text-slate-700 min-h-[80px]">
            <span>{transcript}</span>
            {partialTranscript && (
              <span className="text-slate-400 italic"> {partialTranscript}</span>
            )}
          </div>
        </div>
      )}

      {hasResult && !transcript && sttSupported && (
        <div className="mt-4 text-xs text-slate-500">
          No transcript detected yet — try again and speak closer to the mic.
        </div>
      )}
    </section>
  )
}
