function scoreTone(score) {
  if (score >= 80) return { bar: 'bg-emerald-500', text: 'text-emerald-700', chip: 'bg-emerald-100 text-emerald-700' }
  if (score >= 60) return { bar: 'bg-amber-500',   text: 'text-amber-700',   chip: 'bg-amber-100 text-amber-700' }
  return                  { bar: 'bg-red-500',     text: 'text-red-700',     chip: 'bg-red-100 text-red-700' }
}

function ScoreBar({ score, label }) {
  const t = scoreTone(score)
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className={`text-sm font-semibold tabular-nums ${t.text}`}>{score}</span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${t.bar}`}
          style={{ width: `${Math.max(2, Math.min(100, score))}%` }}
        />
      </div>
    </div>
  )
}

function CategoryCard({ title, data }) {
  if (!data) return null
  const score = typeof data.score === 'number' ? data.score : 0
  const t = scoreTone(score)
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-slate-900">{title}</h4>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${t.chip}`}>
          {score}/100
        </span>
      </div>
      <ScoreBar score={score} label="Score" />
      {data.feedback && (
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">{data.feedback}</p>
      )}
    </div>
  )
}

export default function Scorecard({ loading, delivery, content, error }) {
  if (loading) {
    return (
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-slate-600 text-sm">Analyzing your introduction…</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className="bg-white rounded-2xl shadow-sm border border-red-200 p-6">
        <h3 className="font-semibold text-red-700">Analysis failed</h3>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </section>
    )
  }

  if (!delivery || !content) return null

  const categories = [
    { key: 'grammar',    title: 'Grammar' },
    { key: 'vocabulary', title: 'Vocabulary' },
    { key: 'structure',  title: 'Structure' },
    { key: 'confidence', title: 'Confidence' },
    { key: 'clarity',    title: 'Clarity' },
  ]

  const overall = typeof content.overall === 'number' ? content.overall : 0
  const overallTone = scoreTone(overall)

  return (
    <section className="space-y-6">
      {/* Overall score */}
      <div className="bg-gradient-to-br from-brand-600 to-indigo-700 text-white rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-brand-100">
              Overall score
            </p>
            <p className="mt-2 text-5xl sm:text-6xl font-bold tabular-nums">{overall}</p>
            <p className="mt-1 text-brand-100 text-sm">out of 100</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${overallTone.chip}`}>
            {overall >= 80 ? 'Strong' : overall >= 60 ? 'Solid' : 'Needs work'}
          </div>
        </div>
        {content.summary && (
          <p className="mt-6 text-brand-50 leading-relaxed text-sm sm:text-base">
            {content.summary}
          </p>
        )}
      </div>

      {/* Delivery metrics */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-900 mb-4">Delivery metrics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Metric label="Duration" value={`${delivery.durationSec.toFixed(1)}s`} />
          <Metric label="Word count" value={delivery.words} />
          <Metric
            label="Pace"
            value={`${delivery.wpm} wpm`}
            sub={delivery.pace.label}
          />
          <Metric
            label="Filler words"
            value={delivery.fillerCount}
            sub={delivery.fillerCount > 0 ? 'see breakdown' : 'clean'}
          />
        </div>

        {Object.keys(delivery.fillerBreakdown).length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 mb-2">
              Filler breakdown
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(delivery.fillerBreakdown)
                .sort((a, b) => b[1] - a[1])
                .map(([word, count]) => (
                  <span
                    key={word}
                    className="px-2.5 py-1 text-xs rounded-full bg-slate-100 text-slate-700"
                  >
                    <span className="font-medium">{word}</span> · {count}
                  </span>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Content categories */}
      <div>
        <h3 className="font-semibold text-slate-900 mb-3 px-1">Content analysis</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {categories.map((c) => (
            <CategoryCard key={c.key} title={c.title} data={content[c.key]} />
          ))}
        </div>
      </div>

      {/* Improvements */}
      {Array.isArray(content.improvements) && content.improvements.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-3">Actionable improvements</h3>
          <ul className="space-y-2">
            {content.improvements.map((tip, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex-shrink-0">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Metric({ label, value, sub }) {
  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
    </div>
  )
}